import type { ActiveTask } from '../../core/types'

interface TaskProgressProps {
  task: ActiveTask
}

const clamp = (value: number, min: number, max: number): number =>
  Math.min(max, Math.max(min, value))

const TaskProgress = ({ task }: TaskProgressProps) => {
  const now = Date.now()
  const elapsed = now - task.startedAt
  const total = Math.max(1, task.completesAt - task.startedAt)
  const ratio = clamp(elapsed / total, 0, 1)
  const percent = Math.round(ratio * 100)
  const remainingSeconds = Math.max(0, Math.ceil((task.completesAt - now) / 1000))

  return (
    <div className="task-progress-wrap">
      <div className="task-progress-label">Running... {remainingSeconds}s</div>
      <div className="task-progress-track" role="progressbar" aria-valuemin={0} aria-valuemax={100} aria-valuenow={percent}>
        <div className="task-progress-fill" style={{ width: `${percent}%` }}></div>
      </div>
    </div>
  )
}

export default TaskProgress
