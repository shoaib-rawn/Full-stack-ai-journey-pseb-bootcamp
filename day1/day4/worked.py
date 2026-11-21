def save_task(title: str, filename: str = "tasks.txt") -> None:
    title = title.strip() # leading/trailing spaces hatao
    if not title:
        raise ValueError("Task khaali nahi ho sakta.")

    with open(filename, "a", encoding="utf-8") as file:
        file.write(title + "\n")


def load_tasks(filename: str = "tasks.txt") -> list[str]:
    try:
        with open(filename, "r", encoding="utf-8") as file:
            return [line.strip() for line in file if line.strip()]
    except FileNotFoundError:
        return []


if __name__ == "__main__":
    try:
        save_task((input("Task ka naam: ")))
        print(load_tasks())
    except ValueError as error:
      print(error)
       
  
