import { useEffect, useState } from "react";
import api from "./api/api.js";

function App() {
  const [users, setUsers] = useState([]);
  const [searchTerm, setSearchTerm] = useState("");

  useEffect(() => {
    const fetchUsers = async () => {
      try {
        const res = await api.get("/");

        const filtered = res.data.filter((user) => {
          const scores = [
            Number(user.listening),
            Number(user.reading),
            Number(user.speaking),
            Number(user.writing),
          ];
          if (scores.some(isNaN)) return false;
          return scores.every((s) => s >= 0 && s <= 75);
        });

        setUsers(filtered);
      } catch (err) {
        console.error("API xatolik:", err);
      }
    };

    fetchUsers();
  }, []);

  // IELTS-style rounding
  const getRoundedScore = (num) => {
    const decimal = num % 1;
    return decimal >= 0.5 ? Math.ceil(num) : Math.floor(num);
  };

  const getLevel = (overall) => {
    if (overall >= 65) return { text: "C1", color: "text-emerald-400" };
    if (overall >= 50.5) return { text: "B2", color: "text-yellow-300" };
    if (overall >= 38) return { text: "B1", color: "text-sky-400" };
    return { text: "A2", color: "text-rose-400" };
  };

  const filteredUsers = users.filter((user) =>
    user.name.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-950 via-indigo-900 to-violet-800 text-slate-100 p-6">
      <div className="max-w-6xl mx-auto bg-white/10 backdrop-blur-2xl rounded-3xl shadow-2xl p-8 border border-white/10">
        <h1 className="text-3xl font-semibold text-center mb-8 text-violet-300">
          🎧📘🗣✍️ IELTS Results
        </h1>

        {/* Search */}
        <div className="flex justify-center mb-8">
          <input
            type="text"
            placeholder="Search by name..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full md:w-1/3 px-4 py-2 rounded-xl border border-white/20 bg-white/10 text-white placeholder-slate-400 focus:ring-2 focus:ring-violet-400 outline-none"
          />
        </div>

        {/* Desktop */}
        <div className="hidden md:block overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="bg-violet-700/40">
                <th className="py-3 px-4 text-left">Name</th>
                <th className="py-3 px-4 text-center">Listening</th>
                <th className="py-3 px-4 text-center">Reading</th>
                <th className="py-3 px-4 text-center">Speaking</th>
                <th className="py-3 px-4 text-center">Writing</th>
                <th className="py-3 px-4 text-center">Overall</th>
                <th className="py-3 px-4 text-center">Level</th>
              </tr>
            </thead>
            <tbody>
              {filteredUsers.length ? (
                filteredUsers.map((user, index) => {
                  const scores = [
                    Number(user.listening),
                    Number(user.reading),
                    Number(user.speaking),
                    Number(user.writing),
                  ];

                  const avg = scores.reduce((a, b) => a + b, 0) / 4;
                  const overall = getRoundedScore(avg);
                  const { text, color } = getLevel(overall);

                  return (
                    <tr
                      key={user.id || index}
                      className={`${
                        index % 2 === 0 ? "bg-white/5" : "bg-white/10"
                      } hover:bg-violet-600/30`}
                    >
                      <td className="py-3 px-4">{user.name}</td>
                      <td className="py-3 px-4 text-center">{scores[0]}</td>
                      <td className="py-3 px-4 text-center">{scores[1]}</td>
                      <td className="py-3 px-4 text-center">{scores[2]}</td>
                      <td className="py-3 px-4 text-center">{scores[3]}</td>
                      <td className="py-3 px-4 text-center font-semibold text-violet-300">
                        {overall}
                      </td>
                      <td
                        className={`py-3 px-4 text-center font-bold ${color}`}
                      >
                        {text}
                      </td>
                    </tr>
                  );
                })
              ) : (
                <tr>
                  <td colSpan="7" className="text-center py-6 text-slate-400">
                    No results found
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {/* Mobile */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 md:hidden">
          {filteredUsers.map((user) => {
            const scores = [
              Number(user.listening),
              Number(user.reading),
              Number(user.speaking),
              Number(user.writing),
            ];

            const avg = scores.reduce((a, b) => a + b, 0) / 4;
            const overall = getRoundedScore(avg);
            const { text, color } = getLevel(overall);

            return (
              <div
                key={user.id}
                className="bg-violet-900/40 border border-violet-700/50 rounded-2xl p-4"
              >
                <h2 className="text-lg font-semibold text-violet-300 mb-2">
                  {user.name}
                </h2>

                <div className="grid grid-cols-2 gap-y-1 text-sm">
                  <p>🎧 Listening</p><p className="text-right">{scores[0]}</p>
                  <p>📘 Reading</p><p className="text-right">{scores[1]}</p>
                  <p>🗣 Speaking</p><p className="text-right">{scores[2]}</p>
                  <p>✍️ Writing</p><p className="text-right">{scores[3]}</p>

                  <p className="font-semibold mt-2">⭐ Overall</p>
                  <p className="text-right mt-2 font-semibold text-violet-300">
                    {overall}
                  </p>

                  <p className="font-semibold">🏆 Level</p>
                  <p className={`text-right font-bold ${color}`}>{text}</p>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

export default App;
