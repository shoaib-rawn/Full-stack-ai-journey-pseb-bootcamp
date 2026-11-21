import pytest
from worked import save_task, load_tasks

def test_save_and_load(tmp_path):
    filename = str(tmp_path / "tasks.txt")
    save_task(" Learn Python ", filename)
    assert load_tasks(filename) == ["Learn Python"]

def test_blank_title_raises_error(tmp_path):
    filename = str(tmp_path / "tasks.txt")
    with pytest.raises(ValueError):
        save_task("   ", filename)
