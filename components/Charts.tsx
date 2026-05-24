"use client";

import { Bar, BarChart, CartesianGrid, Legend, Line, LineChart, Pie, PieChart, ResponsiveContainer, Tooltip, XAxis, YAxis, Cell } from "recharts";
import { getGroupCounts, groupAverage } from "@/lib/analysis";
import type { PostTestResult, StudentResult } from "@/types";

const colors = ["#D56C55", "#D6A642", "#287C8E"];

export function GroupPie({ students }: { students: StudentResult[] }) {
  return (
    <ResponsiveContainer width="100%" height={260}>
      <PieChart>
        <Pie data={getGroupCounts(students)} dataKey="count" nameKey="group" outerRadius={90} label>
          {colors.map((color) => (
            <Cell key={color} fill={color} />
          ))}
        </Pie>
        <Tooltip />
      </PieChart>
    </ResponsiveContainer>
  );
}

export function PrePostBar({ students, posttests }: { students: StudentResult[]; posttests: PostTestResult[] }) {
  const data = students.map((student) => ({
    name: student.name,
    "Pré-test": student.totalScore,
    "Post-test": posttests.find((posttest) => posttest.id === student.id)?.totalScore || 0
  }));

  return (
    <ResponsiveContainer width="100%" height={300}>
      <BarChart data={data}>
        <CartesianGrid strokeDasharray="3 3" />
        <XAxis dataKey="name" tick={{ fontSize: 11 }} />
        <YAxis domain={[0, 25]} />
        <Tooltip />
        <Legend />
        <Bar dataKey="Pré-test" fill="#D56C55" radius={[4, 4, 0, 0]} />
        <Bar dataKey="Post-test" fill="#287C8E" radius={[4, 4, 0, 0]} />
      </BarChart>
    </ResponsiveContainer>
  );
}

export function GroupProgressChart({ students, posttests }: { students: StudentResult[]; posttests: PostTestResult[] }) {
  const data = (["G1", "G2", "G3"] as const).map((group) => {
    const groupPosts = posttests.filter((posttest) => students.find((student) => student.id === posttest.id)?.groupName === group);
    return {
      group,
      "Pré-test": groupAverage(students, group),
      "Post-test": groupPosts.length ? Math.round((groupPosts.reduce((sum, item) => sum + item.totalScore, 0) / groupPosts.length) * 10) / 10 : 0
    };
  });

  return (
    <ResponsiveContainer width="100%" height={280}>
      <LineChart data={data}>
        <CartesianGrid strokeDasharray="3 3" />
        <XAxis dataKey="group" />
        <YAxis domain={[0, 25]} />
        <Tooltip />
        <Legend />
        <Line type="monotone" dataKey="Pré-test" stroke="#D56C55" strokeWidth={3} />
        <Line type="monotone" dataKey="Post-test" stroke="#287C8E" strokeWidth={3} />
      </LineChart>
    </ResponsiveContainer>
  );
}
