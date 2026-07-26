import { NextResponse } from "next/server";
import { myAgent } from "@/lib/agent";

export async function POST(req: Request) {
    const { input } = await req.json();
    const result = await myAgent.run(input);
    return NextResponse.json({ output: result });
}
