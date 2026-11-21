tasks = [
    {"title": "Python practice", "done": False, "tags": ["study", "python"]},
    {"title": "Lists review", "done": True, "tags": ["study"]},
]

# Har task ko number aur status ke saath dikhana
for number, task in enumerate(tasks, start=1):
    if task["done"]:
        status = "Done"
    else:
        status = "Pending"

    print(f"{number}. {status}: {task['title']}")

# Sirf incomplete tasks ke titles ki nayi list
open_tasks = [task["title"] for task in tasks if not task["done"]]
print("Incomplete tasks:", open_tasks)

# Tamam tasks ke tags mein se unique tags ka set
unique_tags = {tag for task in tasks for tag in task["tags"]}
print("Unique tags:", unique_tags)

# Tuple: pehli value complete tasks, doosri tamam tasks
completed_count = sum(1 for task in tasks if task["done"])
counts = (completed_count, len(tasks))
print("Completed, total:", counts)
