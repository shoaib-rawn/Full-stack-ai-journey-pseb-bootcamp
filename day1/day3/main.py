from day3 import Task, show_task  # apni doosri file se import

def greet(name: str) -> str:
    return f"Assalam-o-alaikum, {name}!"

task = Task("Python practice")
print(greet("CH shoaib rawn"))
show_task(task)
task.mark_done()
show_task(task)
