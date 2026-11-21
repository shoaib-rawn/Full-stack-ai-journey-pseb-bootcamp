# 45-Day AI Engineer Practice Notebook

**Maqsad:** 45 din tak concepts ko Roman Urdu mein samajhna, code likhna, practice karna, aur apni learning yahan record karna.

**Zaroori baat:** 45 din ka plan practice track hai; job ki guarantee nahi. Har din code ko khud likho, chalao, errors samjho, aur apne alfaaz mein explain karo. Mushkil din ko dobara karna bilkul theek hai.

---

# Day 1 — Python Foundations aur CLI Task Tracker

## Aaj ka agenda

- Python program chalana
- Variables, strings, user input
- Conditions (`if`, `elif`, `else`)
- Loops (`while`, `break`)
- Lists ka basic istemal
- Functions ka pehla ta'aruf
- Command-line task tracker banana

## 1. Program aur Python

**Program:** Instructions ka aik majmua jo computer ko batata hai ke kya kaam karna hai.

**Python:** Aik programming language hai. Hum Python mein instructions likhte hain aur Python interpreter unhein chala kar computer se kaam karwata hai.

Python version dekhne ke liye terminal mein:

```powershell
python --version
```

Agar yeh command kaam na kare, Windows par yeh try karo:

```powershell
py --version
```

## 2. Variable

**Definition:** Variable aik naam hota hai jismein program ke dauran koi value rakhi jati hai.

```python
name = "Ali"
age = 20
```

`name` variable mein text `"Ali"` hai. `age` variable mein number `20` hai. `=` assignment operator hai: yeh right side ki value ko left side ke naam mein rakhta hai.

## 3. String

**Definition:** String text/data hota hai jo quotes ke andar likha jata hai.

```python
city = "Karachi"
message = 'Hello'
```

Single quotes aur double quotes dono se string likh sakte hain. String ke andar letters, spaces, aur digits bhi text ki surat mein ho sakte hain.

## 4. `print()` aur `input()`

**`print()` definition:** `print()` value ya message ko screen par dikhata hai.

**`input()` definition:** `input()` user se keyboard ke zariye text leta hai aur us text ko program ko deta hai.

```python
name = input("Apna naam likho: ")
print("Khush aamdeed", name)
```

`input()` se milne wali value string hoti hai—even agar user `20` likhe. Whitespace hatane ke liye `.strip()`:

```python
name = input("Naam: ").strip()
```

## 5. Boolean values

**Definition:** Boolean aik data type hai jismein sirf do values hoti hain: `True` ya `False`.

```python
is_done = False
```

Boolean aksar conditions aur task status dikhane ke liye kaam aata hai.

## 6. Conditions: `if`, `elif`, `else`

**Definition:** Condition program ko mukhtalif halat ke mutabiq alag code chalane deti hai.

```python
if name:
    print(f"Khush aamdeed, {name}!")
else:
    print("Khush aamdeed!")
```

- `if` pehli condition check karta hai.
- `elif` doosri condition check karta hai agar pehli ghalat ho.
- `else` tab chalta hai jab pehle diye gaye conditions mein se koi bhi sahi na ho.
- Python mein indentation (line se pehle spaces) batati hai kaunsa code condition ke andar hai.
- `if name:` yahan check karta hai ke `name` khaali hai ya us mein text hai.

## 7. List

**Definition:** List values ka ordered collection hai. Iske items ka order rehta hai aur list ko baad mein change kiya ja sakta hai.

```python
tasks = ["Python parho", "Code practice karo"]
tasks.append("Program chalao")
print(tasks)
```

`.append()` list ke aakhir mein aik item add karta hai. List indexing zero se shuru hoti hai: `tasks[0]` pehla item hai.

## 8. Loop: `while` aur `break`

**Loop definition:** Loop aik code block ko baar baar chalata hai.

**`while` definition:** `while` loop apna code tab tak repeat karta hai jab tak uski condition true ho.

**`break` definition:** `break` foran current loop se bahar nikalta hai.

```python
while True:
    choice = input("1 ya 2 chuno; 2 se band hoga: ")
    if choice == "2":
        break
```

`while True` khud se nahi rukta, is liye exit option mein `break` zaroori hai.

## 9. Function ka ta'aruf

**Definition:** Function naam diya hua, dobara istemal hone wala code block hai jo aik khaas kaam karta hai.

```python
def say_hello():
    print("Hello!")

say_hello()
```

`def` function banata hai. Function ka naam likh kar parentheses `()` lagane se usay call, yani execute, karte hain.

## Day 1 practice: CLI Task Tracker

File ka naam `main.py` rakho. Pehle menu, task add karna, task dekhna, aur exit banana:

```python
tasks = []

while True:
    print("\n1. Task add karo")
    print("2. Tasks dekho")
    print("3. Exit")

    choice = input("Option chuno: ").strip()

    if choice == "1":
        task = input("Task ka naam: ").strip()
        if task:
            tasks.append(task)
            print("Task add ho gaya.")
        else:
            print("Task khaali nahi ho sakta.")

    elif choice == "2":
        if tasks:
            for task in tasks:
                print(task)
        else:
            print("Abhi koi task nahi.")

    elif choice == "3":
        print("Allah hafiz!")
        break

    else:
        print("Ghalat option. 1, 2, ya 3 chuno.")
```

Program chalane ke liye terminal mein us folder ke andar:

```powershell
python main.py
```

## Day 1 test checklist

- Aik task add hota hai.
- Khaali task reject hota hai.
- Tasks dekhne par added task dikhai deta hai.
- Ghalat menu option par program crash nahi hota.
- Exit option loop rok deta hai.
- Tum explain kar sakte ho ke `input()` string kyun deta hai.

## Day 1 interview practice

1. Variable kya hota hai?
2. `input()` aur `print()` mein kya farq hai?
3. String kya hoti hai?
4. `if` aur `else` kab chalte hain?
5. `while True` loop ko rokne ke liye kya istemal kiya?
6. List mein pehle item ka index kya hota hai?

## Day 1 meri notes / blockers

- Mujhe yeh samajh aaya:
- Mujhe yahan mushkil hui:
- Mera code chal raha hai? Haan / Nahi
- Main apne alfaaz mein kya explain kar sakta hoon:
- Aaj kitne focused hours practice ki:

---

# Day 2 — Collections aur List Comprehension

## Aaj ka agenda

- Lists: multiple ordered values rakhna aur update karna
- Dictionaries: key-value pairs mein named information rakhna
- Sets: duplicate ke baghair unique values rakhna
- Tuples: fixed ordered values rakhna
- List comprehensions: existing collection se nayi list banana
- In concepts se task data ko organize aur filter karna

## 1. List

**Definition:** List Python ka aisa data structure hai jo aik variable mein kai values ko **tarteeb ke saath** rakhta hai. List ke items ko unki position yani index se dhoond sakte hain, aur list ko baad mein badal sakte hain.

List square brackets `[]` mein likhi jati hai:

```python
fruits = ["apple", "banana", "mango"]
```

`fruits` list hai. Is mein teen string items hain. Python pehle item ko index `0` deta hai, doosre ko `1`, aur teesre ko `2`:

```python
print(fruits[0])  # apple
print(fruits[1])  # banana
```

`.append()` list ke aakhir mein naya item add karta hai. Maujooda index par value rakh kar item update kar sakte hain:

```python
fruits.append("orange")
fruits[1] = "grapes"
print(fruits)  # ['apple', 'grapes', 'mango', 'orange']
```

**Kab use karein?** Jab items ka order aham ho aur items add, remove ya update karne hon—misal ke taur par task list ya students ke naam.

## 2. Dictionary

**Definition:** Dictionary aisa data structure hai jo information ko **key-value pairs** mein rakhta hai. Key aik label ya naam hota hai aur value woh data jo us label ke saath jura ho. Key ke zariye value parhte ya update karte hain.

Dictionary curly braces `{}` mein likhi jati hai. Har key aur value ke darmiyan colon `:` hota hai:

```python
task = {
    "title": "Python practice",
    "done": False,
}
```

Is dictionary mein `"title"` aik key hai aur `"Python practice"` uski value. `"done"` doosri key hai aur `False` uski value.

```python
print(task["title"])  # Python practice
task["done"] = True   # status update
task["priority"] = "high"  # nayi key aur value add
```

`task["title"]` key ke zariye title nikalta hai. Agar value badalni ho to usi key ko assign karo. Nayi key assign karoge to dictionary mein naya pair banega.

**Kab use karein?** Jab aik record ke kai named facts rakhne hon. Aik task ke title, completion status aur priority alag keys se samajhna asaan hota hai.

## 3. Set

**Definition:** Set unique values ka collection hai. Agar aik value set mein kai martaba di jaye to set usay aik hi dafa rakhta hai. Set mein items ka fixed order ya index nahi hota, is liye usay `set[0]` ki tarah nahi parhte.

Set curly braces mein values se banta hai:

```python
tags = {"python", "study", "python"}
print(tags)  # python sirf aik baar maujood hoga
```

Naya item `.add()` se shamil karte hain:

```python
tags.add("coding")
```

Set print karne par values ka order badla hua nazar aa sakta hai. Yeh normal hai, kyun ke set position-based order ki guarantee nahi deta. Khaali set banane ke liye `set()` likho:

```python
empty_tags = set()
```

Sirf `{}` likhne se khaali dictionary banti hai, khaali set nahi.

**Kab use karein?** Jab duplicate values hatani hon ya unique values ka group chahiye ho—misal ke taur par tamam tasks mein istemal huay unique tags.

## 4. Tuple

**Definition:** Tuple ordered collection hai jismein values ki position rehti hai, magar tuple banne ke baad uske items replace, add ya remove nahi kar sakte. Yani tuple immutable hota hai.

Tuple aam tor par parentheses `()` mein likhte hain:

```python
screen_size = (1280, 720)
print(screen_size[0])  # 1280
print(screen_size[1])  # 720
```

Index list ki tarah `0` se shuru hota hai. Par tuple ka item badalne ki koshish error degi:

```python
# screen_size[0] = 800  # Error: tuple ka item update nahi hota
```

**Kab use karein?** Jab kuch related values ka fixed group rakhna ho—misal ke taur par width-height ya latitude-longitude. Agar values ko baar baar badalna hai to list zyada munasib hai.

## 5. List comprehension

**Definition:** List comprehension existing iterable (jaise list) ke items ko process karke **nayi list banane ka mukhtasar tareeqa** hai. Is mein har item par expression chala sakte hain aur condition laga kar kuch items chun sakte hain.

Pehle normal loop se squares ki list banate hain:

```python
numbers = [1, 2, 3, 4]
squares = []

for number in numbers:
    squares.append(number * number)

print(squares)  # [1, 4, 9, 16]
```

List comprehension mein isi kaam ka pattern hai:

```python
squares = [number * number for number in numbers]
```

Is pattern ko is tarah parho: “`numbers` mein har `number` ke liye uska `number * number` nayi list mein dalo.”

Condition ke saath sirf even numbers chunte hain:

```python
even_numbers = [number for number in numbers if number % 2 == 0]
print(even_numbers)  # [2, 4]
```

`if` filter karta hai: jis item ke liye condition true ho, wahi nayi list mein aata hai. `%` remainder deta hai. `number % 2 == 0` ka matlab number ko 2 se divide karne par remainder zero hai, yani number even hai.

**Kab use karein?** Jab aik chhoti, seedhi transformation ya filter se nayi list banani ho. Agar comprehension bohat lambi ya mushkil ho, normal loop likho taa ke code parhna asaan rahe.

## 6. Nested data: list ke andar dictionaries

**Definition:** Nested data ka matlab aik data structure ke andar doosra data structure hona hai. Real programs mein yeh aam hai: tasks ki list hoti hai, aur har task apni details wali dictionary hota hai.

```python
tasks = [
    {"title": "Python practice", "done": False, "tags": ["study", "python"]},
    {"title": "Lists review", "done": True, "tags": ["study"]},
]
```

Is structure mein:

- `tasks` list hai.
- `tasks[0]` pehle task ka dictionary hai.
- `tasks[0]["title"]` pehle task ka title hai.
- `tasks[0]["tags"]` pehle task ke tags ki list hai.

Yani pehle list ke index se task dictionary milti hai, phir dictionary ki key se uski detail.

## Day 2 worked example

Neeche tamam concepts aik example mein hain. Isay `day02_tasks.py` mein type karke chalao:

```python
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
```

`enumerate(tasks, start=1)` task ke saath number deta hai; is liye list screen par 1 se number hoti hai, chahe Python list ka index 0 se ho. `if task["done"]` status check karta hai. `not task["done"]` ka matlab task complete nahi.

`[task["title"] for task in tasks if not task["done"]]` pehle har task dekhta hai, phir incomplete task ka title nayi list mein rakhta hai. Curly braces wala `unique_tags` isi tarah har task aur uske tags par chalta hai, magar natija set hota hai is liye repeated tags aik hi rehte hain. `len(tasks)` total tasks ginta hai. `sum(1 for ...)` har complete task ke liye 1 jama karke completed tasks ginta hai. Aakhir mein tuple dono counts ko fixed pair mein rakhta hai.

## Day 2 practice task

1. Upar wala example khud type karo; copy-paste ke bajaye samajh kar har line likhne ki koshish karo.
2. Teesra task dictionary add karo, jiske tags mein aik purana aur aik naya tag ho.
3. Code chala kar check karo ke tags ke set mein purana tag aik hi martaba hai.
4. User se search word lo aur task titles mein us lafz ko dhoondo. Capitalization ko ignore karne ke liye dono strings par `.lower()` lagao:

```python
search = input("Search word: ").strip().lower()

for task in tasks:
    title = task["title"].lower()
    if search in title:
        print(task["title"])
```

`.lower()` string ke letters ko lowercase karta hai. Is liye user `python`, `Python`, ya `PYTHON` likhe to comparison barabar tarah kaam kar sakta hai. Agar koi title match na ho to aik flag ya counter se `Koi matching task nahi mila.` print karwao.

---

# Day 3 — Functions, Modules, Type Hints, aur Basic Classes

## Aaj ka agenda

- Functions: code ko naam de kar dobara istemal karna
- Parameters aur arguments: function ko data dena
- `return`: function se result wapas lena
- Modules: Python code ko alag files mein rakhna aur import karna
- Type hints: code mein expected data types wazeh karna
- Basic classes aur objects: apna data type aur uska behavior banana

## 1. Function

**Definition:** Function naam diya hua, dobara istemal hone wala code block hai jo aik khaas kaam karta hai. Function se code ko chhote samajhne-yogya hisson mein baant sakte hain.

Function banane ke liye `def` keyword aur function ka naam likhte hain. Function ke andar wali lines indent hoti hain. Function ka naam parentheses ke saath likh kar usay call karte hain:

```python
def say_hello():
    print("Assalam-o-alaikum!")

say_hello()
```

`def say_hello():` function banata hai. Aakhri line us function ko chalati hai. Sirf function define karne se uska code nahi chalta; call karna hota hai.

## 2. Parameters aur arguments

**Parameter definition:** Parameter function ki definition mein likha hua naam hai jo function ko milne wali value ke liye jagah banata hai.

**Argument definition:** Argument woh asal value hai jo function call karte waqt parameter ko di jati hai.

```python
def greet(name):  # name parameter hai
    print(f"Assalam-o-alaikum, {name}!")

greet("Arslan")  # "Arslan" argument hai
```

Yahan function har naam ke liye dobara istemal ho sakta hai. `greet("Arslan")` call par string `"Arslan"` parameter `name` mein aati hai.

Function aik se zyada parameters le sakta hai:

```python
def add(first_number, second_number):
    print(first_number + second_number)

add(4, 6)
```

## 3. `return` aur `print()` ka farq

**`return` definition:** `return` function ka result us jagah wapas bhejta hai jahan se function call hua tha. Result ko variable mein rakh kar baad mein istemal kar sakte hain. `return` aate hi function ka kaam khatam hota hai.

**`print()` definition:** `print()` value ko screen par dikhata hai. Yeh apne aap value ko caller ko wapas nahi deta.

```python
def add(first_number, second_number):
    return first_number + second_number

total = add(4, 6)
print(total)  # 10
```

`add()` ne `10` return kiya, phir woh value `total` mein store hui. `return` ki jagah sirf `print(first_number + second_number)` karoge to jawab screen par nazar aayega, magar caller ko result value wapas nahi milegi.

## 4. Default parameter

**Definition:** Default parameter woh parameter hai jiske liye function definition mein pehle se default value di gayi ho. Call mein value na do to default istemal hoti hai.

```python
def greet(name="dost"):
    print(f"Assalam-o-alaikum, {name}!")

greet()          # Assalam-o-alaikum, dost!
greet("Arslan")  # Assalam-o-alaikum, Arslan!
```

Default value optional input ke liye kaam aati hai. Default parameters ko aam tor par required parameters ke baad rakhte hain.

## 5. Function ka scope

**Definition:** Scope batata hai ke variable program ke kis hisse mein istemal ho sakta hai. Function ke andar banaya gaya local variable aam tor par sirf us function ke andar available hota hai.

```python
def make_message():
    message = "Task add ho gaya."
    return message

result = make_message()
print(result)
```

`message` function ke andar bana hai. Bahar usay seedha `print(message)` nahi kar sakte. Is liye function ne us value ko `return` kiya, aur caller ne `result` mein rakha.

## 6. Modules aur imports

**Definition:** Module aik Python file hoti hai jismein functions, variables, ya classes ho sakte hain. Module code ko alag files mein organize aur doosri files mein reuse karne deta hai.

Do files aik folder mein banao. `task_helpers.py` mein:

```python
def format_task(task, number):
    return f"{number}. {task}"
```

Doosri file `main.py` mein:

```python
from task_helpers import format_task

message = format_task("Python practice", 1)
print(message)
```

`from task_helpers import format_task` module file se function import karta hai. `.py` extension import statement mein nahi likhte. Dono files aik hi folder mein hon to Python module ko dhoond sakta hai.

Python ke built-in modules bhi import hote hain. Misal ke taur par:

```python
import random

number = random.randint(1, 10)
print(number)
```

`random` module se `randint` function liya, jo 1 se 10 ke darmiyan integer deta hai.

## 7. Type hints

**Definition:** Type hint code mein yeh batata hai ke parameter, variable, ya function result se kis qisam ke data ki tawaqqo hai. Type hints code ko parhne aur editor se ghaltiyan pehchanne mein madad dete hain.

```python
def add(first_number: int, second_number: int) -> int:
    return first_number + second_number
```

- `first_number: int` batata hai ke pehle parameter ke liye integer expected hai.
- `second_number: int` doosre parameter ka expected type hai.
- `-> int` batata hai ke function se integer result expected hai.

Aam built-in types:

```python
name: str = "Arslan"       # str yani text
age: int = 20               # int yani poora number
price: float = 12.5         # float yani decimal number
is_done: bool = False       # bool yani True ya False
tasks: list[str] = []       # strings ki list
```

Type hints Python ko zabardasti type check nahi karwate. Yani Python runtime par hint ke bawajood doosri type ki value aa sakti hai; hints insaan aur tools ko code samajhne mein madad dete hain.

## 8. Basic class aur object

**Class definition:** Class apna data type banane ka naqsha ya template hoti hai. Class batati hai ke is type ke object mein kaun sa data aur behavior hoga.

**Object definition:** Object class se banaya gaya aik khaas instance hota hai. Aik class se kai objects bana sakte hain, aur har object ke apne data values ho sakte hain.

```python
class Task:
    def __init__(self, title):
        self.title = title
        self.done = False

    def mark_done(self):
        self.done = True

first_task = Task("Python practice")
print(first_task.title)
print(first_task.done)

first_task.mark_done()
print(first_task.done)
```

`class Task:` `Task` naam ki class banata hai. Class ka naam aam tor par capital letter se shuru karte hain.

`__init__` special method hai jo naya object bante waqt chalta hai. `title` us object ko banate waqt diya gaya parameter hai.

`self` us current object ka reference hai. `self.title = title` title ko isi object ke andar save karta hai. `self.done = False` har naye task ko incomplete banata hai.

`mark_done` object ka method hai. **Method** class ke andar define kiya gaya function hai jo us class ke object ke saath kaam karta hai. `first_task.mark_done()` usi object ka status badalta hai.

Doosra object alag data rakhega:

```python
second_task = Task("Lists parho")
print(second_task.title)  # Lists parho
print(second_task.done)   # False
```

`first_task` complete hai lekin `second_task` abhi incomplete hai, kyun ke dono alag objects hain.

## Day 3 worked example

Chhota task tracker do files mein banao. Ismein class, methods, type hints, function, aur module import aik saath dikhte hain.

`task_helpers.py` file:

```python
class Task:
    def __init__(self, title: str) -> None:  # object banne par chalta hai
        self.title = title
        self.done = False

    def mark_done(self) -> None:
        self.done = True

def show_task(task: Task) -> None:
    print(f"{task.title} — Done: {task.done}")
```

`main.py` file:

```python
from task_helpers import Task, show_task  # apni doosri file se import

def greet(name: str) -> str:
    return f"Assalam-o-alaikum, {name}!"

task = Task("Python practice")
print(greet("Arslan"))
show_task(task)
task.mark_done()
show_task(task)
```

`Task` class object ka naqsha hai; `task` us class ka object hai. `__init__` title aur shuruati status set karta hai. `mark_done()` object ka status badalta hai. `greet()` parameter `name` leta hai aur string return karta hai. `str` aur `None` type hints hain. `task_helpers.py` module hai; `main.py` us se class aur function import karta hai.

Dono files aik folder mein save karke terminal se chalao:

```powershell
python main.py
```

## Day 3 practice task

Apne Day 1 task tracker ko functions mein organize karo. Is version mein classes se pehle function practice par focus hai:

1. `show_menu()` function banao jo menu print kare.
2. `add_task(tasks: list[str]) -> None` function banao jo user se task le aur khaali input reject kare.
3. `show_tasks(tasks: list[str]) -> None` function banao jo tasks number ke saath dikhaye, ya list khaali ho to message de.
4. `main()` function banao jo menu loop chala kar in functions ko call kare.
5. `format_task(task: str, number: int) -> str` function ko alag `task_helpers.py` module mein rakho, phir `main.py` mein import karke task dikhane ke liye istemal karo.
6. Aakhir mein basic `Task` class banao jismein `title`, `done`, aur `mark_done()` hon. Do objects banao aur dekho ke unka status alag rehta hai.

Pehle har function alag se chala kar samjho; phir unhein menu ke saath joro. Agar tamam cheezen aik hi sitting mein na hon to functions aur module pehle mukammal karo, class baad mein.

---

# Day 4 — Exceptions, File I/O, venv, Debugging, aur pytest

## Aaj ka agenda

- Exceptions ko samajhna aur handle karna
- Files mein data likhna aur parhna
- `with` se files safely open karna
- Project ka virtual environment banana
- Errors ko systematically debug karna
- `pytest` se automatic tests likhna

## 1. Exceptions

**Definition:** Exception runtime par aane wala error/event hai jo program ke normal flow ko rok sakta hai. Misal ke taur par text `"abc"` ko integer banane ki koshish `ValueError` deti hai.

```python
try:
    age = int(input("Age likho: "))
    print(age + 1)
except ValueError:
    print("Age digits mein likho, jaise 20.")
```

`try` ke andar woh code likhte hain jahan error aa sakti hai. `except ValueError` us khaas error par chalta hai. Specific exceptions handle karo; khaali `except:` asal bugs ko chhupa sakta hai.

## 2. File I/O

**Definition:** File I/O ka matlab files se data parhna (input) aur files mein data likhna (output) hai.

```python
with open("tasks.txt", "w", encoding="utf-8") as file:
    file.write("Python practice\n")

with open("tasks.txt", "r", encoding="utf-8") as file:
    content = file.read()

print(content)
```

`open()` file kholta hai. `"w"` write mode hai: purana content replace hota hai. `"r"` read mode hai. `"a"` append mode hai: naya content aakhir mein jorta hai. `with` block khatam hote hi file ko band kar deta hai. `encoding="utf-8"` text ke parhne/likhne ka encoding batata hai.

File missing ho to `FileNotFoundError` aa sakta hai:

```python
try:
    with open("tasks.txt", "r", encoding="utf-8") as file:
        content = file.read()
except FileNotFoundError:
    content = ""
```

## 3. Virtual environment (`venv`)

**Definition:** Virtual environment aik project ke Python packages ko alag rakhta hai taa ke doosre projects ke packages ya versions se takraav na ho.

Windows PowerShell mein project folder ke andar environment banao aur activate karo:

```powershell
python -m venv .venv
.venv\Scripts\Activate.ps1
```

Activate hone par prompt mein aam tor par `(.venv)` aata hai. Package isi environment mein install karo:

```powershell
python -m pip install pytest
```

Environment se bahar aane ke liye `deactivate` likho. `.venv` folder ko aam tor par Git mein commit nahi karte.

## 4. Debugging

**Definition:** Debugging code mein error ya ghalat result ki wajah dhoond kar usay durust karna hai.

Error message ki aakhri line se error type dekho, traceback mein apni file aur line dhoondo, phir us line ke paas values `print()` se check karo. Chhote input se masla dobara paida karo, aik change karo, aur phir program chalao. Is tarah andazay ke bajaye error ki asal wajah milti hai.

## 5. pytest basics

**Definition:** Test code ka chhota hissa hai jo check karta hai ke function expected result deta hai. `pytest` tests ko dhoond kar chalane wala Python tool hai.

`task_helpers.py` (aik simple module):

```python
def clean_title(title: str) -> str:
    return title.strip()
```

Isi folder mein `test_task_helpers.py` banao:

```python
from task_helpers import clean_title

def test_clean_title_removes_spaces():
    assert clean_title("  Learn Python  ") == "Learn Python"
```

`assert` expected aur actual value compare karta hai. Test function ka naam `test_` se shuru hota hai. Project folder mein tests chalao:

```powershell
python -m pytest
```

## Day 4 worked example

`day04_files.py` mein yeh code rakho:

```python
def save_task(title: str, filename: str = "tasks.txt") -> None:
    title = title.strip()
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
        save_task(input("Task ka naam: "))
        print(load_tasks())
    except ValueError as error:
        print(error)
```

`save_task()` khaali title par exception raise karta hai aur valid title file ke aakhir mein likhta hai. `load_tasks()` file ko parh kar non-empty lines ki list deta hai; file na mile to khaali list deta hai. `if __name__ == "__main__":` se input wala hissa sirf tab chalta hai jab `day04_files.py` seedha run ho. Pytest jab file ko import karta hai to woh user se input nahi maangta.

`test_day04_files.py` mein file behavior check karo:

```python
import pytest
from day04_files import save_task, load_tasks

def test_save_and_load(tmp_path):
    filename = str(tmp_path / "tasks.txt")
    save_task(" Learn Python ", filename)
    assert load_tasks(filename) == ["Learn Python"]

def test_blank_title_raises_error(tmp_path):
    filename = str(tmp_path / "tasks.txt")
    with pytest.raises(ValueError):
        save_task("   ", filename)
```

`tmp_path` pytest ka temporary folder hai, is liye test asli task file ko nahi badalta. `pytest.raises(ValueError)` confirm karta hai ke blank title par expected exception aati hai. Pehle `.venv` activate karke `python -m pip install pytest` chalao, phir `python -m pytest` se tests run karo.

## Day 4 practice task

Worked example chalao, do tasks save karke dekho ke dono file mein rehte hain, phir blank input try karo. Apne `.venv` mein pytest install karke dono tests chalao. Aik expected value jaan boojh kar badal kar test failure dekho, phir usay sahi karo.

---

# Day 5 — Git aur GitHub

## Aaj ka agenda

- Git aur version control ka maqsad
- Repository banana (`git init`)
- Changes dekhna (`git status`)
- Files staging mein rakhna (`git add`)
- Snapshot save karna (`git commit`)
- Branch par alag kaam karna
- GitHub remote par code push karna
- `.gitignore` se private ya generated files ko Git se bahar rakhna

## 1. Version control aur Git

**Version control definition:** Aisa nizaam jo files mein waqt ke saath hone wali tabdeeliyan record karta hai, taa ke purane versions dekh sako aur samajh sako ke kya badla.

**Git definition:** Git aik version control tool hai. Yeh tumhare computer par project ke changes aur commits track karta hai. Git use karne ke liye GitHub account lazmi nahi.

**Repository (repo) definition:** Repository project ki files aur Git ke change-history ka record hoti hai. `git init` current folder ko local repository banata hai.

Project folder mein terminal khol kar:

```powershell
git init
```

Is se us folder ke andar `.git` naam ka hidden folder banta hai. Is folder ko khud edit ya delete nahi karna; Git ismein history rakhta hai.

## 2. Status, staging, aur commit

**Working directory:** Tumhari aam project files jahan tum code edit karte ho.

**Staging area:** Git ki temporary selection jagah. Yahan batate ho ke aglay commit mein kaun si tabdeeliyan shamil hon.

**Commit definition:** Project ki staged tabdeeliyon ka named snapshot. Commit message batata hai ke us snapshot mein kya kaam hua.

Pehle current state dekho:

```powershell
git status
```

File staging mein rakho aur commit banao:

```powershell
git add worked.py test_day04.py
git commit -m "Add task file handling and tests"
```

`git add` file ko staging area mein rakhta hai. `git commit` staged changes ka snapshot local history mein save karta hai. Commit message chhota aur kaam ko wazeh batane wala rakho.

Tamam current changes stage karne ke liye `git add .` bhi hota hai, lekin pehle `git status` dekho taa ke `.venv` ya secrets ghalti se stage na hon.

## 3. Branches

**Branch definition:** Branch history ki aik alag line hai jahan main project ko foran badle baghair naya kaam kar sakte ho. Kaam complete ho to changes main branch mein merge kiye ja sakte hain.

Branch banana aur us par jana:

```powershell
git switch -c day5-git-practice
```

Yeh nayi `day5-git-practice` branch banata hai aur usay current branch bana deta hai. Branches dekhne ke liye `git branch`; pehle se maujood branch par jane ke liye `git switch branch-name`.

## 4. GitHub aur remote

**GitHub definition:** GitHub website par Git repositories host karne aur logon ke saath code share/review karne ki service hai. Git local computer par chal sakta hai; GitHub uska online collaboration host hai.

**Remote definition:** Remote Git repository ki online ya doosri location ka naam/address hai. Aksar remote ka naam `origin` rakha jata hai.

GitHub par pehle empty repository banao, phir uska URL apne local project ke saath joro:

```powershell
git remote add origin https://github.com/USERNAME/REPOSITORY.git
git push -u origin main
```

`git push` local commits ko remote par bhejta hai. `-u` pehli dafa local branch ko remote branch ke saath link karta hai. Apne asli GitHub username aur repository URL istemal karna. Agar tumhari branch `main` ke bajaye kisi aur naam se hai to `git branch` se naam dekho aur push command mein woh naam do.

Doosron ke naye remote commits lane ke liye:

```powershell
git pull
```

Push karne ke liye GitHub authentication maang sakta hai; password ya access token code file mein kabhi mat likho.

## 5. `.gitignore`

**Definition:** `.gitignore` text file hai jismein un file/folder patterns ke naam hote hain jinhein Git aam tor par untracked changes ki tarah nahi leta.

Python project ke root mein `.gitignore` naam ki file banao:

```gitignore
.venv/
__pycache__/
.pytest_cache/
*.pyc
.env
```

`.venv` mein installed packages aur interpreter files hain, is liye isay GitHub par upload karne ki zaroorat nahi. Cache aur compiled files bhi aam tor par share nahi karte. `.env` mein secrets ho sakte hain; usay commit mat karo. `.gitignore` pehle se tracked file ko khud se untrack nahi karta, is liye status zaroor check karo.

## 6. GitHub par code bhejne se pehle

`git status` dekho. Confirm karo ke `.venv/`, passwords, API keys, private data, aur temporary test files staged nahi. Sirf woh files `git add` karo jo project ke code ya documentation ka hissa hain. `git diff --staged` se commit hone wali tabdeeliyan dekh sakte ho.

## Day 5 worked example

Tumhara `D:\anti\QuantumronicCM` folder pehle se Git repository hai, is liye `45dayspracticeaiengineer` ke andar `git init` mat chalao—nested repository ban jayegi. PowerShell mein repository ke root (`D:\anti\QuantumronicCM`) par jao. Wahan `.gitignore` banao aur upar wale patterns likho. Phir yeh commands chalao:

```powershell
git status
git switch -c day5-git-practice
git add .gitignore 45dayspracticeaiengineer/45_Day_AI_Engineer_Notes.md 45dayspracticeaiengineer/day1/day4/worked.py 45dayspracticeaiengineer/day1/day4/test_day04.py
git status
git diff --staged
git commit -m "Track Day 4 task file code"
git log --oneline
```

`git init` repository banata hai; branch command alag work line shuru karti hai; `git add` chuni hui files stage karta hai; `git diff --staged` staged changes dikhata hai; `git commit` snapshot save karta hai; `git log --oneline` commit history ko mukhtasar dikhata hai.

GitHub par empty repository bana kar uska URL jorne ke baad branch upload karo:

```powershell
git remote add origin https://github.com/USERNAME/REPOSITORY.git
git push -u origin day5-git-practice
```

`USERNAME/REPOSITORY` ko apni details se badlo. Agar GitHub abhi set up nahi, local commands se Git practice mukammal ho jati hai; remote add/push baad mein kar sakte ho.

## Day 5 practice task

Maujooda repository ke root mein `.gitignore` mein `.venv/` aur Python cache patterns add karo, phir sirf apni notes, Day 4 code, aur `.gitignore` stage karke commit karo. `git status` se tasdeeq karo ke `.venv` commit ke liye select nahi hui. Agar GitHub repo available ho to branch push karo.
