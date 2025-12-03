package com.example.com.regular.todo;

import org.springframework.stereotype.Service;

import java.util.ArrayList;
import java.util.List;
import java.util.Map;
import java.util.Optional;
import java.util.concurrent.ConcurrentHashMap;
import java.util.concurrent.atomic.AtomicLong;

@Service
public class TodoService {

    private final Map<Long, Todo> store = new ConcurrentHashMap<>();
    private final AtomicLong idCounter = new AtomicLong(1);

    public List<Todo> findAll() {
        return new ArrayList<>(store.values());
    }

    public Todo create(Todo todo) {
        long id = idCounter.getAndIncrement();
        todo.setId(id);
        store.put(id, todo);
        return todo;
    }

    public Optional<Todo> findById(Long id) {
        return Optional.ofNullable(store.get(id));
    }

    public Optional<Todo> update(Long id, Todo incoming) {
        Todo existing = store.get(id);
        if (existing == null)
            return Optional.empty();
        existing.setTitle(incoming.getTitle());
        existing.setCompleted(incoming.isCompleted());
        return Optional.of(existing);
    }

    public boolean delete(Long id) {
        return store.remove(id) != null;
    }
}
