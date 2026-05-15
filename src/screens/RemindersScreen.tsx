import { useState } from 'react';
import { Plus, X, Check, Trash2 } from 'lucide-react';
import { useLocalStorage } from '../hooks/useLocalStorage';
import type { ReminderItem, ReminderList } from '../types';

function uid() {
  return Math.random().toString(36).slice(2, 10);
}

const DEFAULT_LISTS: ReminderList[] = [
  { id: 'personal', name: 'Personal', color: '#6366f1' },
  { id: 'work', name: 'Work', color: '#f59e0b' },
  { id: 'shopping', name: 'Shopping', color: '#10b981' },
];

const DEFAULT_ITEMS: ReminderItem[] = [
  { id: uid(), text: 'Call the dentist', completed: false, listId: 'personal' },
  { id: uid(), text: 'Finish quarterly report', completed: false, listId: 'work' },
  { id: uid(), text: 'Milk, eggs, bread', completed: false, listId: 'shopping' },
];

export default function RemindersScreen() {
  const [lists, setLists] = useLocalStorage<ReminderList[]>('reminderLists', DEFAULT_LISTS);
  const [items, setItems] = useLocalStorage<ReminderItem[]>('reminderItems', DEFAULT_ITEMS);
  const [activeListId, setActiveListId] = useState(lists[0]?.id ?? 'personal');
  const [newItemText, setNewItemText] = useState('');
  const [showNewList, setShowNewList] = useState(false);
  const [newListName, setNewListName] = useState('');

  const activeList = lists.find(l => l.id === activeListId);
  const visibleItems = items.filter(i => i.listId === activeListId);
  const pending = visibleItems.filter(i => !i.completed);
  const done = visibleItems.filter(i => i.completed);

  const addItem = () => {
    const text = newItemText.trim();
    if (!text) return;
    setItems(prev => [...prev, { id: uid(), text, completed: false, listId: activeListId }]);
    setNewItemText('');
  };

  const toggleItem = (id: string) => {
    setItems(prev => prev.map(i => i.id === id ? { ...i, completed: !i.completed } : i));
  };

  const deleteItem = (id: string) => {
    setItems(prev => prev.filter(i => i.id !== id));
  };

  const addList = () => {
    const name = newListName.trim();
    if (!name) return;
    const colors = ['#8b5cf6', '#ec4899', '#14b8a6', '#f43f5e', '#84cc16'];
    const color = colors[lists.length % colors.length];
    const newList: ReminderList = { id: uid(), name, color };
    setLists(prev => [...prev, newList]);
    setActiveListId(newList.id);
    setNewListName('');
    setShowNewList(false);
  };

  const deleteList = (id: string) => {
    if (lists.length <= 1) return;
    setLists(prev => prev.filter(l => l.id !== id));
    setItems(prev => prev.filter(i => i.listId !== id));
    if (activeListId === id) {
      setActiveListId(lists.find(l => l.id !== id)?.id ?? '');
    }
  };

  return (
    <div style={{ height: '100%', display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
      {/* List tabs */}
      <div style={{
        display: 'flex',
        gap: '8px',
        padding: '12px 16px',
        overflowX: 'auto',
        borderBottom: '1px solid var(--border)',
        flexShrink: 0,
      }}>
        {lists.map(list => {
          const isActive = list.id === activeListId;
          return (
            <button
              key={list.id}
              onClick={() => setActiveListId(list.id)}
              style={{
                flexShrink: 0,
                padding: '7px 16px',
                borderRadius: '20px',
                border: isActive ? `2px solid ${list.color}` : '2px solid var(--border)',
                background: isActive ? list.color + '22' : 'var(--surface)',
                color: isActive ? list.color : 'var(--text-muted)',
                fontSize: '0.85em',
                fontWeight: isActive ? 600 : 400,
                cursor: 'pointer',
                whiteSpace: 'nowrap',
              }}
            >
              {list.name}
            </button>
          );
        })}
        <button
          onClick={() => setShowNewList(true)}
          style={{
            flexShrink: 0,
            padding: '7px 12px',
            borderRadius: '20px',
            border: '2px solid var(--border)',
            background: 'none',
            color: 'var(--text-muted)',
            fontSize: '0.85em',
            cursor: 'pointer',
            display: 'flex',
            alignItems: 'center',
            gap: '4px',
          }}
        >
          <Plus size={14} /> List
        </button>
      </div>

      {/* Items */}
      <div style={{ flex: 1, overflowY: 'auto', padding: '12px 16px' }}>
        {/* List header */}
        {activeList && (
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '14px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <div style={{ width: '10px', height: '10px', borderRadius: '50%', background: activeList.color }} />
              <span style={{ fontWeight: 600, fontSize: '1em' }}>{activeList.name}</span>
              <span style={{ color: 'var(--text-muted)', fontSize: '0.8em' }}>
                {pending.length} remaining
              </span>
            </div>
            {lists.length > 1 && (
              <button
                onClick={() => deleteList(activeList.id)}
                style={{ background: 'none', border: 'none', color: 'var(--text-muted)', padding: '4px', lineHeight: 0 }}
              >
                <Trash2 size={14} />
              </button>
            )}
          </div>
        )}

        {/* Pending */}
        {pending.map(item => (
          <ReminderRow
            key={item.id}
            item={item}
            accentColor={activeList?.color ?? 'var(--accent)'}
            onToggle={toggleItem}
            onDelete={deleteItem}
          />
        ))}

        {/* Completed section */}
        {done.length > 0 && (
          <>
            <div style={{ color: 'var(--text-muted)', fontSize: '0.75em', fontWeight: 600, marginTop: '20px', marginBottom: '8px', textTransform: 'uppercase', letterSpacing: '0.06em' }}>
              Completed ({done.length})
            </div>
            {done.map(item => (
              <ReminderRow
                key={item.id}
                item={item}
                accentColor={activeList?.color ?? 'var(--accent)'}
                onToggle={toggleItem}
                onDelete={deleteItem}
              />
            ))}
          </>
        )}

        {visibleItems.length === 0 && (
          <div style={{ textAlign: 'center', color: 'var(--text-muted)', marginTop: '60px', fontSize: '0.9em' }}>
            No reminders. Add one below.
          </div>
        )}
      </div>

      {/* Add item input */}
      <div style={{
        padding: '12px 16px',
        borderTop: '1px solid var(--border)',
        display: 'flex',
        gap: '10px',
        background: 'var(--bg)',
        flexShrink: 0,
      }}>
        <input
          type="text"
          value={newItemText}
          onChange={e => setNewItemText(e.target.value)}
          onKeyDown={e => e.key === 'Enter' && addItem()}
          placeholder="Add a reminder…"
          style={{
            flex: 1,
            padding: '10px 14px',
            borderRadius: '10px',
            border: '1px solid var(--border)',
            background: 'var(--surface)',
            color: 'var(--text)',
            fontSize: '0.95em',
            outline: 'none',
          }}
        />
        <button
          onClick={addItem}
          style={{
            width: '42px',
            height: '42px',
            borderRadius: '10px',
            border: 'none',
            background: 'var(--accent)',
            color: 'var(--accent-text)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            flexShrink: 0,
          }}
        >
          <Plus size={20} />
        </button>
      </div>

      {/* New list modal */}
      {showNewList && (
        <div
          style={{ position: 'absolute', inset: 0, background: 'rgba(0,0,0,0.45)', display: 'flex', alignItems: 'flex-end', zIndex: 30 }}
          onClick={() => setShowNewList(false)}
        >
          <div
            style={{ background: 'var(--bg)', width: '100%', borderRadius: '20px 20px 0 0', padding: '24px 20px 32px' }}
            onClick={e => e.stopPropagation()}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '18px' }}>
              <h2 style={{ fontWeight: 600, fontSize: '1.1em' }}>New List</h2>
              <button onClick={() => setShowNewList(false)} style={{ background: 'none', border: 'none', color: 'var(--text-muted)' }}>
                <X size={20} />
              </button>
            </div>
            <input
              type="text"
              value={newListName}
              onChange={e => setNewListName(e.target.value)}
              onKeyDown={e => e.key === 'Enter' && addList()}
              placeholder="List name"
              autoFocus
              style={{
                width: '100%',
                padding: '11px 14px',
                borderRadius: '10px',
                border: '1px solid var(--border)',
                background: 'var(--surface)',
                color: 'var(--text)',
                fontSize: '1em',
                outline: 'none',
              }}
            />
            <button
              onClick={addList}
              style={{
                marginTop: '14px',
                width: '100%',
                padding: '14px',
                borderRadius: '12px',
                border: 'none',
                background: 'var(--accent)',
                color: 'var(--accent-text)',
                fontSize: '1em',
                fontWeight: 600,
                cursor: 'pointer',
              }}
            >
              Create
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

function ReminderRow({
  item,
  accentColor,
  onToggle,
  onDelete,
}: {
  item: ReminderItem;
  accentColor: string;
  onToggle: (id: string) => void;
  onDelete: (id: string) => void;
}) {
  return (
    <div style={{
      display: 'flex',
      alignItems: 'center',
      gap: '12px',
      padding: '11px 0',
      borderBottom: '1px solid var(--border)',
    }}>
      <button
        onClick={() => onToggle(item.id)}
        style={{
          flexShrink: 0,
          width: '24px',
          height: '24px',
          borderRadius: '50%',
          border: `2px solid ${item.completed ? accentColor : 'var(--border)'}`,
          background: item.completed ? accentColor : 'transparent',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          cursor: 'pointer',
          transition: 'all 0.15s',
        }}
      >
        {item.completed && <Check size={13} color="#fff" strokeWidth={3} />}
      </button>
      <span style={{
        flex: 1,
        fontSize: '0.95em',
        color: item.completed ? 'var(--text-muted)' : 'var(--text)',
        textDecoration: item.completed ? 'line-through' : 'none',
      }}>
        {item.text}
      </span>
      <button
        onClick={() => onDelete(item.id)}
        style={{ background: 'none', border: 'none', color: 'var(--text-muted)', padding: '4px', lineHeight: 0, opacity: 0.6 }}
      >
        <Trash2 size={14} />
      </button>
    </div>
  );
}
