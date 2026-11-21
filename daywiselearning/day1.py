tasks = []

while True:
    print("\n0. Main Menu")
    print("1. Exit")

    start_choice = input("Option chuno: ").strip()

    if start_choice == "0":
        while True:
            print("\n1. Task add karo")
            print("2. Tasks dekho")
            print("3. Main Menu")

            choice = input("Option chuno: ").strip()

            if choice == "1":
                task = input("Task ka naam: ").strip()

                if task:
                    tasks.append(task)
                    print("Task add ho gaya.")
                    break
                else:
                    print("Task khaali nahi ho sakta.")
                      # Loop dobara chalega aur 1, 2, 3 ke options dikhayega.

            elif choice == "2":
                if tasks:
                    for number, task in enumerate(tasks, start=1):
                        print(f"{number}. {task}")
                else:
                    print("Abhi koi task nahi.")

            elif choice == "3":
                break  # Submenu se bahar, main menu par wapas

            else:
                print("Ghalat option. 1, 2, ya 3 chuno.")

    elif start_choice == "1":
        print("Allah hafiz!")
        break

    else:
        print("Ghalat option. 0 ya 1 chuno.")
