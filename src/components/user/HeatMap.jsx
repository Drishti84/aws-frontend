import React, { useMemo } from "react";

const getDaysInRange = (days = 140) => {
  const out = [];
  const now = new Date();
  for (let i = days - 1; i >= 0; i -= 1) {
    const d = new Date(now);
    d.setDate(now.getDate() - i);
    out.push(d);
  }
  return out;
};

const getLevelColor = (count) => {
  if (count >= 8) return "#216e39";
  if (count >= 5) return "#30a14e";
  if (count >= 2) return "#9be9a8";
  if (count >= 1) return "#ebedf0";
  return "#161b22";
};

const HeatMapProfile = () => {
  const activity = useMemo(() => {
    return getDaysInRange(140).map((date) => {
      const count = Math.floor(Math.random() * 10);
      return { date, count };
    });
  }, []);

  return (
    <div style={{ marginTop: "12px" }}>
      <h4 style={{ margin: "0 0 10px", color: "#f0f6fc" }}>Contribution Activity</h4>
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(20, 12px)",
          gap: "4px",
          alignItems: "center",
        }}
      >
        {activity.map((item) => (
          <div
            key={item.date.toISOString()}
            title={`${item.date.toDateString()} - ${item.count} contributions`}
            style={{
              width: "12px",
              height: "12px",
              borderRadius: "2px",
              backgroundColor: getLevelColor(item.count),
              border: "1px solid rgba(255,255,255,0.08)",
            }}
          />
        ))}
      </div>
    </div>
  );
};

export default HeatMapProfile;
