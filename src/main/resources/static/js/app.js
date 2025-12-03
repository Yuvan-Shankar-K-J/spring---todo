const apiBase = '/api/todos';

async function fetchTodos(){
  const res = await fetch(apiBase);
  if(!res.ok) return [];
  return await res.json();
}

function renderTodos(todos){
  const ul = document.getElementById('todo-list');
  ul.innerHTML = '';
  todos.forEach(t => {
    const li = document.createElement('li');
    li.className = 'todo-item';

    const cb = document.createElement('input');
    cb.type = 'checkbox';
    cb.checked = t.completed;
    cb.addEventListener('change', async ()=>{
      t.completed = cb.checked;
      await fetch(`${apiBase}/${t.id}`, {
        method:'PUT',
        headers:{'Content-Type':'application/json'},
        body:JSON.stringify(t)
      });
      loadAndRender();
    });

    const span = document.createElement('div');
    span.className = 'title' + (t.completed ? ' completed' : '');
    span.textContent = t.title || '';

    const del = document.createElement('button');
    del.className = 'delete';
    del.textContent = 'Delete';
    del.addEventListener('click', async ()=>{
      await fetch(`${apiBase}/${t.id}`, {method:'DELETE'});
      loadAndRender();
    });

    li.appendChild(cb);
    li.appendChild(span);
    li.appendChild(del);
    ul.appendChild(li);
  });
}

async function addTodo(title){
  const res = await fetch(apiBase, {
    method:'POST',
    headers:{'Content-Type':'application/json'},
    body:JSON.stringify({title, completed:false})
  });
  return res.ok;
}

async function loadAndRender(){
  const todos = await fetchTodos();
  renderTodos(todos);
}

document.addEventListener('DOMContentLoaded', ()=>{
  const form = document.getElementById('new-todo-form');
  const input = document.getElementById('new-todo-input');

  form.addEventListener('submit', async (e)=>{
    e.preventDefault();
    const val = input.value && input.value.trim();
    if(!val) return;
    await addTodo(val);
    input.value = '';
    loadAndRender();
  });

  loadAndRender();
});
(function(){
  const storageKey = 'simple_todos_v1'
  const form = document.getElementById('todo-form')
  const input = document.getElementById('todo-input')
  const listEl = document.getElementById('todo-list')
  const emptyMsg = document.getElementById('empty-msg')
  const hideCompleted = document.getElementById('hide-completed')
  const clearBtn = document.getElementById('clear-btn')
  const clearAllBtn = document.getElementById('clear-all')

  let todos = []

  function load(){
    try{
      const raw = localStorage.getItem(storageKey)
      todos = raw ? JSON.parse(raw) : []
    }catch(e){
      console.error('Failed to parse todos', e)
      todos = []
    }
  }

  function save(){
    localStorage.setItem(storageKey, JSON.stringify(todos))
  }

  function render(){
    listEl.innerHTML = ''
    const filtered = hideCompleted.checked ? todos.filter(t=>!t.done) : todos
    if(filtered.length===0){
      emptyMsg.style.display = 'block'
    } else {
      emptyMsg.style.display = 'none'
    }

    filtered.forEach(todo=>{
      const li = document.createElement('li')
      li.className = 'todo-item' + (todo.done? ' completed':'')

      const chk = document.createElement('input')
      chk.type = 'checkbox'
      chk.checked = !!todo.done
      chk.addEventListener('change', ()=>{
        toggleDone(todo.id)
      })

      const label = document.createElement('div')
      label.className = 'label'
      label.textContent = todo.text

      const editBtn = document.createElement('button')
      editBtn.title = 'Edit'
      editBtn.innerHTML = '✏️'
      editBtn.addEventListener('click', ()=>{ editTodo(todo.id) })

      const delBtn = document.createElement('button')
      delBtn.title = 'Delete'
      delBtn.innerHTML = '🗑️'
      delBtn.addEventListener('click', ()=>{ deleteTodo(todo.id) })

      li.appendChild(chk)
      li.appendChild(label)
      li.appendChild(editBtn)
      li.appendChild(delBtn)
      listEl.appendChild(li)
    })
  }

  function addTodo(text){
    const t = { id: Date.now().toString(36) + Math.random().toString(36).slice(2,6), text: text.trim(), done:false }
    if(!t.text) return
    todos.unshift(t)
    save()
    render()
  }

  function toggleDone(id){
    const idx = todos.findIndex(t=>t.id===id)
    if(idx===-1) return
    todos[idx].done = !todos[idx].done
    save(); render()
  }

  function deleteTodo(id){
    todos = todos.filter(t=>t.id!==id)
    save(); render()
  }

  function clearCompleted(){
    todos = todos.filter(t=>!t.done)
    save(); render()
  }

  function clearAll(){
    if(!confirm('Clear all todos?')) return
    todos = []
    save(); render()
  }

  function editTodo(id){
    const idx = todos.findIndex(t=>t.id===id)
    if(idx===-1) return
    const newText = prompt('Edit todo', todos[idx].text)
    if(newText===null) return
    todos[idx].text = newText.trim()
    save(); render()
  }

  form.addEventListener('submit', (e)=>{
    e.preventDefault()
    addTodo(input.value)
    input.value = ''
    input.focus()
  })

  hideCompleted.addEventListener('change', ()=> render())
  clearBtn.addEventListener('click', clearCompleted)
  clearAllBtn.addEventListener('click', clearAll)

  // init
  load(); render()
})();
