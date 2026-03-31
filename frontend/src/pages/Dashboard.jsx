import { useEffect, useState } from "react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { useAuth } from "../context/AuthContext";
import api from "../services/api";

const initialTaskForm = {
  title: "",
  description: "",
  priority: "medium",
  dueDate: "",
};

const Dashboard = () => {
  const { user, logout } = useAuth();
  const [tasks, setTasks] = useState([]);
  const [sessions, setSessions] = useState([]);
  const [daily, setDaily] = useState(null);
  const [weekly, setWeekly] = useState([]);
  const [monthly, setMonthly] = useState([]);
  const [taskForm, setTaskForm] = useState(initialTaskForm);
  const [loading, setLoading] = useState(true);
  const [submittingTask, setSubmittingTask] = useState(false);
  const [focusLoading, setFocusLoading] = useState(false);
  const [error, setError] = useState("");

  const activeSession = sessions.find((session) => session.isActive);

  const fetchDashboardData = async () => {
    setLoading(true);
    setError("");

    try {
      const responses = await Promise.all([
        api.get("/tasks"),
        api.get("/focus"),
        api.get("/analytics/focus/daily"),
        api.get("/analytics/focus/weekly"),
        api.get("/analytics/focus/monthly"),
      ]);

      setTasks(responses[0].data.data);
      setSessions(responses[1].data.data);
      setDaily(responses[2].data.data);
      setWeekly(responses[3].data.data.breakdown);
      setMonthly(responses[4].data.data.breakdown);
    } catch (requestError) {
      setError(
        requestError.response?.data?.message ||
          "Could not load the dashboard right now"
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const handleTaskSubmit = async (event) => {
    event.preventDefault();
    setSubmittingTask(true);
    setError("");

    try {
      await api.post("/tasks", {
        ...taskForm,
        dueDate: taskForm.dueDate || null,
      });
      setTaskForm(initialTaskForm);
      await fetchDashboardData();
    } catch (requestError) {
      setError(requestError.response?.data?.message || "Could not create task");
    } finally {
      setSubmittingTask(false);
    }
  };

  const handleTaskStatusToggle = async (task) => {
    try {
      await api.patch(`/tasks/${task._id}`, {
        status: task.status === "completed" ? "pending" : "completed",
      });
      await fetchDashboardData();
    } catch (requestError) {
      setError(requestError.response?.data?.message || "Could not update task");
    }
  };

  const handleDeleteTask = async (taskId) => {
    try {
      await api.delete(`/tasks/${taskId}`);
      await fetchDashboardData();
    } catch (requestError) {
      setError(requestError.response?.data?.message || "Could not delete task");
    }
  };

  const handleFocusStart = async () => {
    setFocusLoading(true);
    setError("");

    try {
      const pendingTask = tasks.find((task) => task.status === "pending");
      await api.post("/focus/start", {
        taskId: pendingTask?._id,
      });
      await fetchDashboardData();
    } catch (requestError) {
      setError(requestError.response?.data?.message || "Could not start focus session");
    } finally {
      setFocusLoading(false);
    }
  };

  const handleFocusEnd = async () => {
    setFocusLoading(true);
    setError("");

    try {
      await api.post("/focus/end");
      await fetchDashboardData();
    } catch (requestError) {
      setError(requestError.response?.data?.message || "Could not end focus session");
    } finally {
      setFocusLoading(false);
    }
  };

  if (loading) {
    return <div className="page-shell">Loading dashboard...</div>;
  }

  const summary = daily?.summary;

  return (
    <div className="page-shell">
      <header className="topbar">
        <div>
          <p className="eyebrow">DevTrack</p>
          <h1>{user?.name}'s productivity cockpit</h1>
          <p className="muted">Keep tasks moving, protect focus time, and watch your output trend.</p>
        </div>

        <button className="secondary-button" onClick={logout}>
          Logout
        </button>
      </header>

      {error ? <p className="form-error">{error}</p> : null}

      <section className="stat-grid">
        <article className="stat-card">
          <span>Productivity score</span>
          <strong>{summary?.productivityScore ?? 0}</strong>
          <small>Calculated from focus time, consistency, and task completion.</small>
        </article>
        <article className="stat-card">
          <span>Focus minutes</span>
          <strong>{summary?.totalFocusMinutes ?? 0}</strong>
          <small>Tracked over the last 30 days.</small>
        </article>
        <article className="stat-card">
          <span>Completion rate</span>
          <strong>{summary?.completionRate ?? 0}%</strong>
          <small>
            {summary?.completedTasks ?? 0} of {summary?.totalTasks ?? 0} tasks completed.
          </small>
        </article>
        <article className="stat-card">
          <span>Session consistency</span>
          <strong>{summary?.consistencyDays ?? 0} days</strong>
          <small>{summary?.sessionCount ?? 0} sessions completed in the current scoring window.</small>
        </article>
      </section>

      <section className="content-grid">
        <div className="panel">
          <div className="panel-header">
            <div>
              <h2>Focus control</h2>
              <p className="muted">
                {activeSession
                  ? `Active since ${new Date(activeSession.startTime).toLocaleTimeString()}`
                  : "No active focus session"}
              </p>
            </div>
            {activeSession ? (
              <button
                className="primary-button"
                onClick={handleFocusEnd}
                disabled={focusLoading}
              >
                {focusLoading ? "Ending..." : "End Session"}
              </button>
            ) : (
              <button
                className="primary-button"
                onClick={handleFocusStart}
                disabled={focusLoading}
              >
                {focusLoading ? "Starting..." : "Start Session"}
              </button>
            )}
          </div>

          <div className="session-list">
            {sessions.slice(0, 5).map((session) => (
              <article key={session._id} className="session-item">
                <div>
                  <strong>{session.task?.title || "General deep work"}</strong>
                  <p className="muted">
                    {new Date(session.startTime).toLocaleString()} {session.endTime ? "to " : ""}
                    {session.endTime ? new Date(session.endTime).toLocaleString() : "in progress"}
                  </p>
                </div>
                <span>{session.isActive ? "Active" : `${session.duration} min`}</span>
              </article>
            ))}
          </div>
        </div>

        <div className="panel">
          <div className="panel-header">
            <div>
              <h2>New task</h2>
              <p className="muted">Capture work before it steals your attention.</p>
            </div>
          </div>

          <form className="task-form" onSubmit={handleTaskSubmit}>
            <input
              type="text"
              placeholder="Ship analytics endpoint"
              value={taskForm.title}
              onChange={(event) =>
                setTaskForm((current) => ({ ...current, title: event.target.value }))
              }
              required
            />
            <textarea
              placeholder="Optional task notes"
              value={taskForm.description}
              onChange={(event) =>
                setTaskForm((current) => ({
                  ...current,
                  description: event.target.value,
                }))
              }
              rows={3}
            />
            <div className="inline-fields">
              <select
                value={taskForm.priority}
                onChange={(event) =>
                  setTaskForm((current) => ({ ...current, priority: event.target.value }))
                }
              >
                <option value="low">Low priority</option>
                <option value="medium">Medium priority</option>
                <option value="high">High priority</option>
              </select>
              <input
                type="date"
                value={taskForm.dueDate}
                onChange={(event) =>
                  setTaskForm((current) => ({ ...current, dueDate: event.target.value }))
                }
              />
            </div>
            <button className="primary-button" type="submit" disabled={submittingTask}>
              {submittingTask ? "Saving..." : "Add Task"}
            </button>
          </form>
        </div>
      </section>

      <section className="content-grid">
        <div className="panel">
          <div className="panel-header">
            <div>
              <h2>Weekly focus trend</h2>
              <p className="muted">Completed minutes by ISO week.</p>
            </div>
          </div>
          <div className="chart-shell">
            <ResponsiveContainer width="100%" height={280}>
              <BarChart data={weekly}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} />
                <XAxis dataKey="label" />
                <YAxis />
                <Tooltip />
                <Bar dataKey="totalMinutes" fill="#0f766e" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="panel">
          <div className="panel-header">
            <div>
              <h2>Monthly focus trend</h2>
              <p className="muted">Six-month view of completed focus sessions.</p>
            </div>
          </div>
          <div className="chart-shell">
            <ResponsiveContainer width="100%" height={280}>
              <BarChart data={monthly}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} />
                <XAxis dataKey="label" />
                <YAxis />
                <Tooltip />
                <Bar dataKey="totalMinutes" fill="#f97316" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </section>

      <section className="panel">
        <div className="panel-header">
          <div>
            <h2>Task tracker</h2>
            <p className="muted">Prioritized work with completion toggles and due dates.</p>
          </div>
        </div>

        <div className="task-list">
          {tasks.map((task) => (
            <article key={task._id} className="task-item">
              <div>
                <h3>{task.title}</h3>
                <p className="muted">{task.description || "No description provided."}</p>
                <p className="task-meta">
                  <span>{task.priority} priority</span>
                  <span>{task.status}</span>
                  <span>
                    {task.dueDate
                      ? `Due ${new Date(task.dueDate).toLocaleDateString()}`
                      : "No due date"}
                  </span>
                </p>
              </div>

              <div className="task-actions">
                <button
                  className="secondary-button"
                  onClick={() => handleTaskStatusToggle(task)}
                >
                  {task.status === "completed" ? "Mark Pending" : "Mark Complete"}
                </button>
                <button
                  className="danger-button"
                  onClick={() => handleDeleteTask(task._id)}
                >
                  Delete
                </button>
              </div>
            </article>
          ))}
        </div>
      </section>
    </div>
  );
};

export default Dashboard;
