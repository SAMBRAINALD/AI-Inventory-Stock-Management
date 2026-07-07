import { AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from "recharts";

interface Props {
  data: { day: string; sales: number }[];
}

export default function SalesTrendChart({ data }: Props) {
  return (
    <ResponsiveContainer width="100%" height={240}>
      <AreaChart data={data} margin={{ top: 10, right: 10, left: -10, bottom: 0 }}>
        <defs>
          <linearGradient id="salesFill" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#0D9488" stopOpacity={0.28} />
            <stop offset="100%" stopColor="#0D9488" stopOpacity={0} />
          </linearGradient>
        </defs>
        <CartesianGrid vertical={false} stroke="#EDEFF3" />
        <XAxis dataKey="day" tick={{ fontSize: 12, fill: "#8A93A3" }} axisLine={false} tickLine={false} />
        <YAxis tick={{ fontSize: 12, fill: "#8A93A3" }} axisLine={false} tickLine={false} width={40} />
        <Tooltip
          formatter={(value) => [`₹${Number(value).toLocaleString("en-IN")}`, "Sales"]}
          contentStyle={{ borderRadius: 10, border: "1px solid #E4E7EC", fontSize: 13 }}
        />
        <Area type="monotone" dataKey="sales" stroke="#0D9488" strokeWidth={2.5} fill="url(#salesFill)" />
      </AreaChart>
    </ResponsiveContainer>
  );
}
