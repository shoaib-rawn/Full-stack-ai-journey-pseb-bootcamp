class Task:
    def __init__(self, title: str) -> None:  # object banne par chalta hai
        self.title = title
        self.done = False

    def mark_done(self) -> None:
        self.done = True

def show_task(task: Task) -> None:
    print(f"{task.title} — Done: {task.done}")
