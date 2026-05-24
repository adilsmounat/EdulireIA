import { groupLabels } from "@/lib/analysis";
import type { GroupName, StudentResult } from "@/types";

export function StudentTable({
  students,
  emptyMessage = "Aucun résultat saisi pour le moment.",
  onGroupChange
}: {
  students: StudentResult[];
  emptyMessage?: string;
  onGroupChange?: (studentId: string, groupName: GroupName | "") => void;
}) {
  return (
    <div className="overflow-x-auto">
      <table className="w-full min-w-[760px] border-collapse text-sm">
        <thead>
          <tr className="border-b border-black/10 text-left text-ink/60">
            <th className="py-3 pr-3">Élève</th>
            <th className="px-3 py-3">Explicite</th>
            <th className="px-3 py-3">Inférence</th>
            <th className="px-3 py-3">Lexique</th>
            <th className="px-3 py-3">Reformulation</th>
            <th className="px-3 py-3">Application</th>
            <th className="px-3 py-3">Total</th>
            <th className="px-3 py-3">Groupe</th>
          </tr>
        </thead>
        <tbody>
          {!students.length && (
            <tr>
              <td colSpan={8} className="py-8 text-center text-ink/60">
                {emptyMessage}
              </td>
            </tr>
          )}
          {students.map((student) => (
            <tr key={student.id} className="border-b border-black/5">
              <td className="py-3 pr-3 font-semibold">{student.name}</td>
              <td className="px-3 py-3">{student.explicite}</td>
              <td className="px-3 py-3">{student.inference}</td>
              <td className="px-3 py-3">{student.lexique}</td>
              <td className="px-3 py-3">{student.reformulation}</td>
              <td className="px-3 py-3">{student.application}</td>
              <td className="px-3 py-3 font-bold">{student.totalScore}/25</td>
              <td className="px-3 py-3">
                {onGroupChange ? (
                  <select
                    className="w-full rounded-lg border border-black/10 bg-white px-2 py-2 text-sm"
                    value={student.groupName || ""}
                    onChange={(event) => onGroupChange(student.id, event.target.value as GroupName | "")}
                  >
                    <option value="">Non attribué</option>
                    {(["G1", "G2", "G3"] as const).map((group) => (
                      <option key={group} value={group}>{groupLabels[group]}</option>
                    ))}
                  </select>
                ) : (
                  student.groupName ? groupLabels[student.groupName] : "Non attribué"
                )}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
