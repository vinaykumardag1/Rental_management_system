import React from "react";

export default function RoomsTab() {
  const roomsData = [
    {
      room: "Room 101",
      beds: [
        { id: "101-A", status: "occupied", name: "Rahul S." },
        { id: "101-B", status: "vacant", name: "Vacant" },
      ],
    },
    {
      room: "Room 102",
      beds: [
        { id: "102-A", status: "occupied", name: "Priya P." },
        { id: "102-B", status: "occupied", name: "Suresh M." },
      ],
    },
    {
      room: "Room 103",
      beds: [
        { id: "103-A", status: "vacant", name: "Vacant" },
        { id: "103-B", status: "vacant", name: "Vacant" },
      ],
    },
    {
      room: "Room 104",
      beds: [
        { id: "104-A", status: "occupied", name: "Karthik R." },
        { id: "104-B", status: "occupied", name: "Amit K." },
      ],
    },
  ];

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center border-b border-slate-800 pb-4">
        <h3 className="text-lg font-bold text-white">Interactive Room & Bed Topology Grid</h3>
        <span className="text-xs font-semibold text-emerald-400">Total Capacity: 48 Beds</span>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        {roomsData.map((roomData, idx) => (
          <div key={idx} className="p-4 rounded-xl bg-slate-950 border border-slate-800 space-y-3">
            <div className="flex justify-between items-center text-xs font-bold text-slate-200">
              <span>{roomData.room}</span>
              <span className="text-[10px] text-slate-400">2-Sharing</span>
            </div>
            <div className="space-y-2">
              {roomData.beds.map((bed) => {
                const isOccupied = bed.status === "occupied";
                return (
                  <div
                    key={bed.id}
                    className={`p-2 rounded-lg text-xs font-semibold flex justify-between items-center ${
                      isOccupied
                        ? "bg-slate-900 border border-slate-800 text-slate-300"
                        : "bg-emerald-950/40 border border-emerald-500/30 text-emerald-300"
                    }`}
                  >
                    <span>{bed.id}</span>
                    <span className="text-[10px] font-bold">{bed.name}</span>
                  </div>
                );
              })}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
