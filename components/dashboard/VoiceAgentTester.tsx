"use client";

import React, { useState, useEffect, useRef } from "react";
import {
  Alert,
  Avatar,
  Box,
  Button,
  Chip,
  CircularProgress,
  Divider,
  FormControl,
  Grid,
  IconButton,
  InputLabel,
  MenuItem,
  Paper,
  Select,
  Tab,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Tabs,
  TextField,
  Tooltip,
  Typography,
} from "@mui/material";
import {
  PhoneInTalk as PhoneIcon,
  CallEnd as CallEndIcon,
  Send as SendIcon,
  Mic as MicIcon,
  MicOff as MicOffIcon,
  VolumeUp as VolumeUpIcon,
  VolumeOff as VolumeOffIcon,
  SmartToy as BotIcon,
  Refresh as RefreshIcon,
  EventAvailable as BookingIcon,
  Build as ToolIcon,
  ContentCopy as CopyIcon,
} from "@mui/icons-material";
import api from "@/lib/api";

interface ChatMessage {
  role: "user" | "model";
  text: string;
  toolCalls?: Array<{ name: string; args: Record<string, unknown>; result: Record<string, unknown> }>;
  intent?: string;
  transferToOwner?: boolean;
}

interface VoiceAgentTesterProps {
  pgId: string;
  pgName?: string;
  pgs?: Array<{ id: string; name: string }>;
}

const QUICK_PROMPTS = [
  "Are any three sharing beds available from Monday?",
  "I want to book a visit for tomorrow at 4 PM",
  "WiFi is not working in Room 102",
  "What is my pending rent for Room 101?",
  "Can I speak with the PG manager?",
];

export default function VoiceAgentTester({ pgId, pgName, pgs = [] }: VoiceAgentTesterProps) {
  const selectablePgs = pgs.filter((p) => p.id !== "all");
  const [manualPgId, setManualPgId] = useState(selectablePgs[0]?.id || "");
  const effectivePgId = pgId !== "all" ? pgId : manualPgId || selectablePgs[0]?.id || "";
  const [loadingMeta, setLoadingMeta] = useState(false);
  const [geminiConfigured, setGeminiConfigured] = useState(true);
  const [resolvedPgName, setResolvedPgName] = useState(pgName || "Your PG");
  const [initialGreeting, setInitialGreeting] = useState("");
  const [systemPromptPreview, setSystemPromptPreview] = useState("");
  const [visitBookings, setVisitBookings] = useState<any[]>([]);
  const [callLogs, setCallLogs] = useState<any[]>([]);

  const [callActive, setCallActive] = useState(false);
  const [callLogId, setCallLogId] = useState<string | undefined>(undefined);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [inputText, setInputText] = useState("");
  const [callerPhone, setCallerPhone] = useState("9876543210");
  const [sending, setSending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [refreshTick, setRefreshTick] = useState(0);

  const [rightTab, setRightTab] = useState(0);
  const [ttsEnabled, setTtsEnabled] = useState(false);
  const [listening, setListening] = useState(false);
  const [copiedWebhook, setCopiedWebhook] = useState(false);

  const chatEndRef = useRef<HTMLDivElement | null>(null);
  const recognitionRef = useRef<any>(null);

  useEffect(() => {
    if (!effectivePgId) return;
    let cancelled = false;

    const loadTelemetry = async () => {
      await Promise.resolve();
      if (cancelled) return;
      setLoadingMeta(true);
      try {
        const res = await api.get(`/voice/simulate-turn?pgId=${encodeURIComponent(effectivePgId)}`);
        if (cancelled) return;
        setGeminiConfigured(Boolean(res.data.geminiConfigured));
        setResolvedPgName(res.data.pgName || "Your PG");
        setInitialGreeting(res.data.initialGreeting || "");
        setSystemPromptPreview(res.data.systemPromptPreview || "");
        setVisitBookings(res.data.visitBookings || []);
        setCallLogs(res.data.callLogs || []);
        setError(null);
      } catch (err: any) {
        if (!cancelled) {
          setError(err.response?.data?.error || "Failed to load AI receptionist data.");
        }
      } finally {
        if (!cancelled) {
          setLoadingMeta(false);
        }
      }
    };

    loadTelemetry();
    return () => {
      cancelled = true;
    };
  }, [effectivePgId, refreshTick]);

  const triggerTelemetryRefresh = () => {
    setRefreshTick((t) => t + 1);
  };

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const speakText = (text: string) => {
    if (!ttsEnabled || typeof window === "undefined" || !("speechSynthesis" in window)) return;
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = "en-IN";
    utterance.rate = 1.02;
    window.speechSynthesis.speak(utterance);
  };

  const handleStartCall = () => {
    const greeting =
      initialGreeting ||
      `Hello, thank you for calling ${resolvedPgName}, this is Ananya speaking. Are you calling to enquire about a new bed or do you need help as an existing resident?`;
    setCallActive(true);
    setCallLogId(undefined);
    setError(null);
    setMessages([{ role: "model", text: greeting, intent: "CALL_STARTED" }]);
    speakText(greeting);
  };

  const handleEndCall = () => {
    if (typeof window !== "undefined" && "speechSynthesis" in window) {
      window.speechSynthesis.cancel();
    }
    if (recognitionRef.current) {
      recognitionRef.current.stop();
      setListening(false);
    }
    setCallActive(false);
    if (effectivePgId) {
      triggerTelemetryRefresh();
    }
  };

  const handleSendTurn = async (overrideMessage?: string) => {
    const text = (overrideMessage ?? inputText).trim();
    if (!text || !effectivePgId || sending) return;

    if (!callActive) {
      setCallActive(true);
    }

    const historyForApi = messages.map((m) => ({ role: m.role, text: m.text }));
    const optimisticMessages: ChatMessage[] = [...messages, { role: "user", text }];
    setMessages(optimisticMessages);
    if (!overrideMessage) setInputText("");
    setSending(true);
    setError(null);

    try {
      const res = await api.post("/voice/simulate-turn", {
        pgId: effectivePgId,
        message: text,
        history: historyForApi,
        callerPhone: callerPhone.trim() || "Browser Simulator",
        callLogId,
      });

      const data = res.data;
      setCallLogId(data.callLogId);

      const assistantMsg: ChatMessage = {
        role: "model",
        text: data.reply,
        toolCalls: data.toolCalls || [],
        intent: data.intent,
        transferToOwner: Boolean(data.transferToOwner),
      };

      setMessages((prev) => [...prev, assistantMsg]);
      speakText(data.reply);

      // Refresh call logs & visit bookings whenever a tool mutated data
      if ((data.toolCalls && data.toolCalls.length > 0) || !callLogId) {
        triggerTelemetryRefresh();
      }
    } catch (err: any) {
      setError(err.response?.data?.error || "Failed to get response from Ananya AI.");
    } finally {
      setSending(false);
    }
  };

  const handleToggleMic = () => {
    if (typeof window === "undefined") return;
    const SpeechRecognition =
      (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;

    if (!SpeechRecognition) {
      setError("Browser speech recognition is not supported here. Please type your message below.");
      return;
    }

    if (listening && recognitionRef.current) {
      recognitionRef.current.stop();
      setListening(false);
      return;
    }

    const recognition = new SpeechRecognition();
    recognition.lang = "en-IN";
    recognition.interimResults = false;
    recognition.maxAlternatives = 1;

    recognition.onresult = (event: any) => {
      const spoken = event.results?.[0]?.[0]?.transcript;
      if (spoken) {
        handleSendTurn(spoken);
      }
    };

    recognition.onerror = () => {
      setListening(false);
    };

    recognition.onend = () => {
      setListening(false);
    };

    recognitionRef.current = recognition;
    setListening(true);
    recognition.start();
  };

  const webhookUrl =
    typeof window !== "undefined" && effectivePgId
      ? `${window.location.origin}/api/voice/webhook?pgId=${effectivePgId}`
      : `/api/voice/webhook?pgId=${effectivePgId}`;

  const handleCopyWebhook = async () => {
    if (typeof navigator !== "undefined" && navigator.clipboard) {
      await navigator.clipboard.writeText(webhookUrl);
      setCopiedWebhook(true);
      setTimeout(() => setCopiedWebhook(false), 2000);
    }
  };

  if (!effectivePgId) {
    return null;
  }

  return (
    <Box sx={{ mt: 5 }}>
      <Box
        sx={{
          mb: 2,
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          flexWrap: "wrap",
          gap: 2,
        }}
      >
        <Box>
          <Typography variant="h6" sx={{ fontWeight: 800, display: "flex", alignItems: "center", gap: 1 }}>
            <BotIcon color="primary" />
            Test Your AI Receptionist (Ananya)
          </Typography>
          <Typography variant="body2" color="text.secondary">
            Simulate live phone inquiries, bed checks, visit bookings, maintenance tickets, and rent lookups before connecting a phone number.
          </Typography>
        </Box>

        <Box sx={{ display: "flex", alignItems: "center", gap: 1.5, flexWrap: "wrap" }}>
          {pgId === "all" && selectablePgs.length > 0 && (
            <FormControl size="small" sx={{ minWidth: 200 }}>
              <InputLabel id="voice-pg-select-label">Target PG</InputLabel>
              <Select
                labelId="voice-pg-select-label"
                value={effectivePgId}
                label="Target PG"
                onChange={(e) => {
                  setManualPgId(e.target.value);
                  setCallActive(false);
                  setMessages([]);
                  setCallLogId(undefined);
                }}
                sx={{ borderRadius: 2 }}
              >
                {selectablePgs.map((p) => (
                  <MenuItem key={p.id} value={p.id}>
                    {p.name}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>
          )}
          <Button
            size="small"
            variant="outlined"
            startIcon={<RefreshIcon />}
            onClick={triggerTelemetryRefresh}
            disabled={loadingMeta}
            sx={{ borderRadius: 2, fontWeight: 700 }}
          >
            Refresh Logs
          </Button>
        </Box>
      </Box>

      {!geminiConfigured && (
        <Alert severity="warning" sx={{ mb: 2.5, borderRadius: 3 }}>
          <strong>GEMINI_API_KEY</strong> is not set in <code>.env</code>. Add your Gemini API key to test live AI responses with <code>gemini-3.5-flash-lite</code>.
        </Alert>
      )}

      {error && (
        <Alert severity="error" sx={{ mb: 2.5, borderRadius: 3 }} onClose={() => setError(null)}>
          {error}
        </Alert>
      )}

      <Grid container spacing={3}>
        {/* Left: Live Browser Call Simulator */}
        <Grid size={{ xs: 12, lg: 6 }}>
          <Paper
            sx={{
              p: 3,
              borderRadius: 4,
              border: "1px solid",
              borderColor: "divider",
              display: "flex",
              flexDirection: "column",
              height: "100%",
              minHeight: 500,
            }}
          >
            <Box
              sx={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                flexWrap: "wrap",
                gap: 1.5,
                pb: 2,
                borderBottom: "1px solid",
                borderColor: "divider",
              }}
            >
              <Box sx={{ display: "flex", alignItems: "center", gap: 1.5 }}>
                <Avatar sx={{ bgcolor: callActive ? "success.main" : "primary.main" }}>
                  <PhoneIcon />
                </Avatar>
                <Box>
                  <Typography variant="subtitle1" sx={{ fontWeight: 700, lineHeight: 1.2 }}>
                    {resolvedPgName}
                  </Typography>
                  <Typography variant="caption" color="text.secondary">
                    {callActive ? "Call Connected • gemini-3.5-flash-lite" : "Ready to simulate inbound call"}
                  </Typography>
                </Box>
              </Box>

              <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
                <Tooltip title={ttsEnabled ? "Mute AI Voice" : "Speak AI Replies Aloud"}>
                  <IconButton
                    size="small"
                    color={ttsEnabled ? "primary" : "default"}
                    onClick={() => setTtsEnabled((v) => !v)}
                  >
                    {ttsEnabled ? <VolumeUpIcon fontSize="small" /> : <VolumeOffIcon fontSize="small" />}
                  </IconButton>
                </Tooltip>

                {!callActive ? (
                  <Button
                    variant="contained"
                    color="success"
                    size="small"
                    startIcon={<PhoneIcon />}
                    onClick={handleStartCall}
                    sx={{ borderRadius: 2, fontWeight: 700 }}
                  >
                    Start Test Call
                  </Button>
                ) : (
                  <Button
                    variant="outlined"
                    color="error"
                    size="small"
                    startIcon={<CallEndIcon />}
                    onClick={handleEndCall}
                    sx={{ borderRadius: 2, fontWeight: 700 }}
                  >
                    End Call
                  </Button>
                )}
              </Box>
            </Box>

            <Box sx={{ display: "flex", gap: 1.5, alignItems: "center", py: 1.5 }}>
              <TextField
                size="small"
                label="Simulated Caller Phone"
                value={callerPhone}
                onChange={(e) => setCallerPhone(e.target.value)}
                sx={{ width: 210 }}
              />
              {callLogId && (
                <Chip
                  size="small"
                  label={`Log ID: ${callLogId.slice(0, 8)}`}
                  variant="outlined"
                  sx={{ fontFamily: "monospace" }}
                />
              )}
            </Box>

            {/* Transcript Box */}
            <Box
              sx={{
                flexGrow: 1,
                overflowY: "auto",
                maxHeight: 280,
                minHeight: 220,
                p: 2,
                borderRadius: 3,
                bgcolor: "action.hover",
                display: "flex",
                flexDirection: "column",
                gap: 1.5,
                mb: 2,
              }}
            >
              {messages.length === 0 ? (
                <Box
                  sx={{
                    height: "100%",
                    display: "flex",
                    flexDirection: "column",
                    alignItems: "center",
                    justifyContent: "center",
                    textAlign: "center",
                    px: 2,
                    py: 4,
                  }}
                >
                  <Typography variant="body2" color="text.secondary" sx={{ mb: 1 }}>
                    Click <strong>Start Test Call</strong> or pick a quick caller prompt below to test Ananya with live database tools.
                  </Typography>
                </Box>
              ) : (
                messages.map((msg, idx) => (
                  <Box
                    key={idx}
                    sx={{
                      alignSelf: msg.role === "user" ? "flex-end" : "flex-start",
                      maxWidth: "85%",
                    }}
                  >
                    <Paper
                      elevation={0}
                      sx={{
                        px: 2,
                        py: 1.25,
                        borderRadius: 2.5,
                        bgcolor: msg.role === "user" ? "primary.main" : "background.paper",
                        color: msg.role === "user" ? "primary.contrastText" : "text.primary",
                        border: "1px solid",
                        borderColor: msg.role === "user" ? "primary.main" : "divider",
                      }}
                    >
                      <Typography variant="caption" sx={{ fontWeight: 700, opacity: 0.8, display: "block", mb: 0.25 }}>
                        {msg.role === "user" ? "Caller" : "Ananya AI"}
                      </Typography>
                      <Typography variant="body2">{msg.text}</Typography>

                      {msg.toolCalls && msg.toolCalls.length > 0 && (
                        <Box sx={{ mt: 1, display: "flex", flexWrap: "wrap", gap: 0.5 }}>
                          {msg.toolCalls.map((tc, tIdx) => (
                            <Chip
                              key={tIdx}
                              size="small"
                              icon={<ToolIcon sx={{ fontSize: 14 }} />}
                              label={tc.name}
                              color="info"
                              variant="outlined"
                              sx={{ fontSize: "0.7rem", height: 22 }}
                            />
                          ))}
                        </Box>
                      )}

                      {msg.transferToOwner && (
                        <Chip
                          size="small"
                          label="Escalated: Transfer to Owner"
                          color="warning"
                          sx={{ mt: 1, fontWeight: 700, height: 22 }}
                        />
                      )}
                    </Paper>
                  </Box>
                ))
              )}
              {sending && (
                <Box sx={{ display: "flex", alignItems: "center", gap: 1, color: "text.secondary" }}>
                  <CircularProgress size={16} />
                  <Typography variant="caption">Ananya is thinking &amp; checking RentPGMS...</Typography>
                </Box>
              )}
              <div ref={chatEndRef} />
            </Box>

            {/* Quick Test Prompts */}
            <Box sx={{ display: "flex", flexWrap: "wrap", gap: 0.75, mb: 2 }}>
              {QUICK_PROMPTS.map((prompt) => (
                <Chip
                  key={prompt}
                  label={prompt}
                  size="small"
                  onClick={() => handleSendTurn(prompt)}
                  disabled={sending}
                  sx={{ cursor: "pointer", fontSize: "0.72rem" }}
                />
              ))}
            </Box>

            {/* Input Form */}
            <Box
              component="form"
              onSubmit={(e) => {
                e.preventDefault();
                handleSendTurn();
              }}
              sx={{ display: "flex", gap: 1 }}
            >
              <TextField
                fullWidth
                size="small"
                placeholder="Type what the caller says..."
                value={inputText}
                onChange={(e) => setInputText(e.target.value)}
                disabled={sending}
              />
              <Tooltip title={listening ? "Stop Listening" : "Speak via Mic"}>
                <IconButton
                  color={listening ? "error" : "primary"}
                  onClick={handleToggleMic}
                  disabled={sending}
                >
                  {listening ? <MicOffIcon /> : <MicIcon />}
                </IconButton>
              </Tooltip>
              <Button
                type="submit"
                variant="contained"
                disabled={sending || !inputText.trim()}
                endIcon={<SendIcon />}
                sx={{ borderRadius: 2, fontWeight: 700, px: 2.5 }}
              >
                Send
              </Button>
            </Box>
          </Paper>
        </Grid>

        {/* Right: Visit Bookings, AI Call Logs & Telephony Webhook Config */}
        <Grid size={{ xs: 12, lg: 6 }}>
          <Paper
            sx={{
              p: 3,
              borderRadius: 4,
              border: "1px solid",
              borderColor: "divider",
              height: "100%",
              minHeight: 500,
              display: "flex",
              flexDirection: "column",
            }}
          >
            <Tabs
              value={rightTab}
              onChange={(_, v) => setRightTab(v)}
              sx={{ borderBottom: 1, borderColor: "divider", mb: 2 }}
            >
              <Tab
                icon={<BookingIcon fontSize="small" />}
                iconPosition="start"
                label={`Visit Bookings (${visitBookings.length})`}
                sx={{ fontWeight: 700, textTransform: "none" }}
              />
              <Tab
                icon={<PhoneIcon fontSize="small" />}
                iconPosition="start"
                label={`AI Call Logs (${callLogs.length})`}
                sx={{ fontWeight: 700, textTransform: "none" }}
              />
              <Tab
                label="Webhook & Prompt"
                sx={{ fontWeight: 700, textTransform: "none" }}
              />
            </Tabs>

            {loadingMeta ? (
              <Box sx={{ display: "flex", justifyContent: "center", alignItems: "center", flexGrow: 1 }}>
                <CircularProgress size={28} />
              </Box>
            ) : rightTab === 0 ? (
              <TableContainer sx={{ maxHeight: 390 }}>
                <Table size="small" stickyHeader>
                  <TableHead>
                    <TableRow>
                      <TableCell sx={{ fontWeight: 700 }}>Lead</TableCell>
                      <TableCell sx={{ fontWeight: 700 }}>Sharing</TableCell>
                      <TableCell sx={{ fontWeight: 700 }}>Visit Slot</TableCell>
                      <TableCell sx={{ fontWeight: 700 }}>Status</TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {visitBookings.length === 0 ? (
                      <TableRow>
                        <TableCell colSpan={4} align="center" sx={{ py: 4, color: "text.secondary" }}>
                          No visit bookings yet. Ask Ananya to book a visit in the simulator!
                        </TableCell>
                      </TableRow>
                    ) : (
                      visitBookings.map((b) => (
                        <TableRow key={b.id} hover>
                          <TableCell>
                            <Typography variant="body2" sx={{ fontWeight: 700 }}>
                              {b.leadName}
                            </Typography>
                            <Typography variant="caption" color="text.secondary">
                              {b.leadPhone}
                            </Typography>
                          </TableCell>
                          <TableCell>{b.sharingType}</TableCell>
                          <TableCell>
                            <Typography variant="body2">{b.visitDate}</Typography>
                            <Typography variant="caption" color="text.secondary">
                              {b.visitTime}
                            </Typography>
                          </TableCell>
                          <TableCell>
                            <Chip
                              size="small"
                              label={b.status}
                              color={b.status === "CONFIRMED" ? "success" : "default"}
                              sx={{ fontWeight: 700 }}
                            />
                          </TableCell>
                        </TableRow>
                      ))
                    )}
                  </TableBody>
                </Table>
              </TableContainer>
            ) : rightTab === 1 ? (
              <TableContainer sx={{ maxHeight: 390 }}>
                <Table size="small" stickyHeader>
                  <TableHead>
                    <TableRow>
                      <TableCell sx={{ fontWeight: 700 }}>Caller</TableCell>
                      <TableCell sx={{ fontWeight: 700 }}>Intent</TableCell>
                      <TableCell sx={{ fontWeight: 700 }}>Summary</TableCell>
                      <TableCell sx={{ fontWeight: 700 }}>When</TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {callLogs.length === 0 ? (
                      <TableRow>
                        <TableCell colSpan={4} align="center" sx={{ py: 4, color: "text.secondary" }}>
                          No AI call logs recorded yet for this property.
                        </TableCell>
                      </TableRow>
                    ) : (
                      callLogs.map((log) => (
                        <TableRow key={log.id} hover>
                          <TableCell>
                            <Typography variant="body2" sx={{ fontWeight: 600 }}>
                              {log.callerPhone}
                            </Typography>
                            <Typography variant="caption" color="text.secondary">
                              {log.callDirection} • {log.durationSeconds}s
                            </Typography>
                          </TableCell>
                          <TableCell>
                            <Chip size="small" label={log.intent || "INQUIRY"} variant="outlined" />
                          </TableCell>
                          <TableCell sx={{ maxWidth: 210 }}>
                            <Typography variant="caption" color="text.secondary">
                              {log.summary || "No summary"}
                            </Typography>
                          </TableCell>
                          <TableCell sx={{ whiteSpace: "nowrap" }}>
                            <Typography variant="caption">
                              {new Date(log.createdAt).toLocaleString()}
                            </Typography>
                          </TableCell>
                        </TableRow>
                      ))
                    )}
                  </TableBody>
                </Table>
              </TableContainer>
            ) : (
              <Box sx={{ display: "flex", flexDirection: "column", gap: 2 }}>
                <Box>
                  <Typography variant="subtitle2" sx={{ fontWeight: 700, mb: 0.5 }}>
                    Telephony Webhook Endpoint (Twilio / Plivo / Exotel)
                  </Typography>
                  <Box sx={{ display: "flex", gap: 1 }}>
                    <TextField
                      fullWidth
                      size="small"
                      value={webhookUrl}
                      slotProps={{ input: { readOnly: true } }}
                    />
                    <Button
                      size="small"
                      variant="outlined"
                      startIcon={<CopyIcon />}
                      onClick={handleCopyWebhook}
                    >
                      {copiedWebhook ? "Copied" : "Copy"}
                    </Button>
                  </Box>
                </Box>

                <Divider />

                <Box>
                  <Typography variant="subtitle2" sx={{ fontWeight: 700, mb: 0.5 }}>
                    Injected Dynamic PG Knowledge Prompt
                  </Typography>
                  <TextField
                    fullWidth
                    multiline
                    rows={11}
                    value={systemPromptPreview}
                    slotProps={{
                      input: {
                        readOnly: true,
                        sx: { fontFamily: "monospace", fontSize: "0.75rem" },
                      },
                    }}
                  />
                </Box>
              </Box>
            )}
          </Paper>
        </Grid>
      </Grid>
    </Box>
  );
}
