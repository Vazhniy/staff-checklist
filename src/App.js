import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { supabase } from './supabaseClient';
import './App.css';

const fade = {
  hidden: { opacity: 0 },
  visible: { opacity: 1, transition: { duration: 0.4, ease: [0.25, 0.46, 0.45, 0.94] } },
  exit: { opacity: 0, transition: { duration: 0.3, ease: [0.55, 0.085, 0.68, 0.53] } }
};

const slideInLeft = {
  hidden: { opacity: 0, x: -60, scale: 0.95 },
  visible: { 
    opacity: 1, 
    x: 0, 
    scale: 1,
    transition: { 
      type: "spring", 
      stiffness: 300, 
      damping: 28,
      duration: 0.5
    }
  },
  exit: { 
    opacity: 0, 
    x: -60, 
    scale: 0.95,
    transition: { 
      duration: 0.4,
      ease: [0.55, 0.085, 0.68, 0.53]
    }
  }
};

const scaleIn = {
  hidden: { opacity: 0, scale: 0.9, y: 10 },
  visible: {
    opacity: 1,
    scale: 1,
    y: 0,
    transition: {
      type: "spring",
      stiffness: 400,
      damping: 30,
      duration: 0.5
    }
  },
  exit: {
    opacity: 0,
    scale: 0.95,
    y: 5,
    transition: { duration: 0.3 }
  }
};

const slideUp = {
  hidden: { opacity: 0, y: 30, filter: 'blur(8px)' },
  visible: {
    opacity: 1,
    y: 0,
    filter: 'blur(0px)',
    transition: {
      type: "spring",
      stiffness: 280,
      damping: 25,
      duration: 0.5
    }
  },
  exit: {
    opacity: 0,
    y: 20,
    transition: { duration: 0.3 }
  }
};

const tap = { 
  whileTap: { 
    scale: 0.96,
    transition: { duration: 0.15 }
  } 
};

const hover = {
  whileHover: { 
    scale: 1.02,
    y: -2,
    transition: { duration: 0.2 }
  }
};

const fadeUp = {
  hidden: { opacity: 0, y: 20 },
  visible: {
    opacity: 1,
    y: 0,
    transition: {
      type: "spring",
      stiffness: 300,
      damping: 24,
      duration: 0.4
    }
  },
  exit: {
    opacity: 0,
    y: 10,
    transition: { duration: 0.3 }
  }
};

const premiumSlideUp = {
  hidden: { opacity: 0, y: 60, scale: 0.9 },
  visible: {
    opacity: 1,
    y: 0,
    scale: 1,
    transition: {
      type: "spring",
      stiffness: 300,
      damping: 25,
      duration: 0.6
    }
  },
  exit: {
    opacity: 0,
    y: 30,
    scale: 0.95,
    transition: { duration: 0.4 }
  }
};

const cardHover = {
  whileHover: { 
    y: -15,
    scale: 1.03,
    rotateY: 5,
    rotateX: 2,
    transition: { 
      type: "spring", 
      stiffness: 400, 
      damping: 25,
      duration: 0.3
    }
  },
  whileTap: { 
    scale: 0.95,
    y: -5
  }
};

const staggerPremium = {
  visible: {
    transition: {
      staggerChildren: 0.1
    }
  }
};

const App = () => {
  const [checklistItem, setChecklistItem] = useState('');
  const [activeTab, setActiveTab] = useState('openingWeekday');
  const [openingWeekday, setOpeningWeekday] = useState([]);
  const [closingWeekday, setClosingWeekday] = useState([]);
  const [openingWeekend, setOpeningWeekend] = useState([]);
  const [closingWeekend, setClosingWeekend] = useState([]);
  const [employees, setEmployees] = useState([]);
  const [showEmployeeModal, setShowEmployeeModal] = useState(false);
  const [newEmployee, setNewEmployee] = useState({ 
    firstName: '', 
    lastName: '', 
    position: '', 
    phone: '', 
    pin: '',
    isAdmin: false
  });
  const [history, setHistory] = useState([]);
  const [showAddForm, setShowAddForm] = useState(false);
  const [showMobileMenu, setShowMobileMenu] = useState(false);
  const [showNotification, setShowNotification] = useState(false);
  const [notificationMessage, setNotificationMessage] = useState('');
  const [notificationType, setNotificationType] = useState('success');
  const [chatMessages, setChatMessages] = useState([]);
  const [newChatMessage, setNewChatMessage] = useState('');
  const [imagePreview, setImagePreview] = useState(null);
  const [imageFile, setImageFile] = useState(null);
  const [currentEmployee, setCurrentEmployee] = useState(null);
  const [showLogin, setShowLogin] = useState(true);
  const [loginPhone, setLoginPhone] = useState('');
  const [loginPin, setLoginPin] = useState('');
  const [showProfile, setShowProfile] = useState(false);
  const [editingProfile, setEditingProfile] = useState(false);
  const [profileData, setProfileData] = useState({});
  const [adminAction, setAdminAction] = useState('addUser');
  const [manualPoints, setManualPoints] = useState({ employeeId: '', points: '' });
  const [showChecklistSelector, setShowChecklistSelector] = useState(false);
  
  const [storeItems, setStoreItems] = useState([]);
  const [purchasedItems, setPurchasedItems] = useState([]);
  const [completedToday, setCompletedToday] = useState({});
  const [showAdminPanel, setShowAdminPanel] = useState(false);
  const [newStoreItem, setNewStoreItem] = useState({
    name: '',
    description: '',
    price: '',
    image: '🛒',
    image_url: '',
    category: 'Напитки'
  });
  const [editingStoreItem, setEditingStoreItem] = useState(null);

  // НОВЫЕ СОСТОЯНИЯ ДЛЯ TO-DO LIST С ТЕМАМИ И ПОДТЕМАМИ
  const [topics, setTopics] = useState([]);
  const [subtasks, setSubtasks] = useState([]);
  const [subtaskComments, setSubtaskComments] = useState({});
  const [showAddTopic, setShowAddTopic] = useState(false);
  const [newTopic, setNewTopic] = useState({ 
    title: '', 
    description: '', 
    category: 'Общие', 
    priority: 'medium', 
    deadline: '' 
  });
  const [showAddSubtask, setShowAddSubtask] = useState(false);
  const [newSubtask, setNewSubtask] = useState({ 
    topic_id: '', 
    title: '', 
    description: '', 
    points: 2, 
    priority: 'medium' 
  });
  const [, setEditingTopic] = useState(null);
  const [showComments, setShowComments] = useState({});
  const [newComment, setNewComment] = useState('');
  const [expandedTopics, setExpandedTopics] = useState({});

  // Константы для категорий и приоритетов
  const topicCategories = ['Общие', 'Уборка', 'Бар', 'Кухня', 'Администрирование', 'Обучение'];
  const priorities = [
    { value: 'low', label: 'Низкий', color: '#10b981', emoji: '🟢' },
    { value: 'medium', label: 'Средний', color: '#f59e0b', emoji: '🟡' },
    { value: 'high', label: 'Высокий', color: '#ef4444', emoji: '🔴' },
    { value: 'critical', label: 'Критичный', color: '#dc2626', emoji: '⚫' }
  ];

  // НОВЫЕ СОСТОЯНИЯ ДЛЯ СБРОСА ПРОГРЕССА
  const [showResetConfirm, setShowResetConfirm] = useState(false);
  const [resetChecklistType, setResetChecklistType] = useState(null);
  const [showResetSuccess, setShowResetSuccess] = useState(false);

  const prevCompletionState = useRef({});
  const fileInputRef = useRef(null);
  const avatarInputRef = useRef(null);

  // Функция для обновления баллов сотрудника
  const updateEmployeePoints = async (employeeId, points) => {
    try {
      const { error } = await supabase
        .from('employees')
        .update({ 
          points: points,
          updated_at: new Date().toISOString()
        })
        .eq('id', employeeId);
      
      if (error) {
        console.error('Ошибка обновления баллов:', error);
        throw error;
      }
    } catch (error) {
      console.error('Ошибка в updateEmployeePoints:', error);
      throw error;
    }
  };

  // Функция для загрузки актуальных данных сотрудника
  const loadCurrentEmployeeData = async (employeeId) => {
    try {
      const { data, error } = await supabase
        .from('employees')
        .select('*')
        .eq('id', employeeId)
        .single();
      
      if (error) throw error;
      
      if (data) {
        const employeeWithDefaults = {
          ...data,
          rating: data.rating || 0,
          is_admin: data.is_admin || false,
          avatar_data: data.avatar_data || null,
          avatar_url: data.avatar_url || null
        };
        setCurrentEmployee(employeeWithDefaults);
        setProfileData(employeeWithDefaults);
        localStorage.setItem('currentEmployee', JSON.stringify(employeeWithDefaults));
        return employeeWithDefaults;
      }
    } catch (e) {
      console.error('Ошибка загрузки данных сотрудника:', e);
    }
  };

  // Функция для обновления рейтинга сотрудника
  const updateEmployeeRating = async (employeeId, rating) => {
    try {
      const { error } = await supabase
        .from('employees')
        .update({ 
          rating: rating,
          updated_at: new Date().toISOString()
        })
        .eq('id', employeeId);
      
      if (error) {
        console.warn('Колонка rating не существует, пропускаем обновление рейтинга');
        return;
      }
    } catch (e) {
      console.warn('Ошибка обновления рейтинга:', e);
    }
  };

  // Функции для работы с темами и подтемами
  const loadTopics = async () => {
    try {
      const { data, error } = await supabase
        .from('todo_topics')
        .select('*')
        .order('created_at', { ascending: false });
      
      if (error) throw error;
      setTopics(data || []);
    } catch (e) {
      console.error('Ошибка загрузки тем:', e);
      showNotificationMessage('Ошибка загрузки тем', 'error');
    }
  };

  const loadSubtasks = async () => {
    try {
      const { data, error } = await supabase
        .from('todo_subtasks')
        .select('*')
        .order('created_at', { ascending: true });
      
      if (error) throw error;
      setSubtasks(data || []);
    } catch (e) {
      console.error('Ошибка загрузки подтем:', e);
      showNotificationMessage('Ошибка загрузки подтем', 'error');
    }
  };

  const loadComments = async () => {
    try {
      const { data, error } = await supabase
        .from('todo_comments')
        .select('*, employees(first_name, last_name, position, avatar_data, avatar_url)')
        .order('created_at', { ascending: true });
      
      if (error) throw error;
      
      // Группируем комментарии по подзадачам
      const commentsBySubtask = {};
      (data || []).forEach(comment => {
        if (!commentsBySubtask[comment.subtask_id]) {
          commentsBySubtask[comment.subtask_id] = [];
        }
        commentsBySubtask[comment.subtask_id].push({
          ...comment,
          employee_name: comment.employees ? 
            `${comment.employees.first_name} ${comment.employees.last_name}` : 'Неизвестно',
          employee_position: comment.employees?.position || '',
          employee_avatar: comment.employees?.avatar_data || comment.employees?.avatar_url || null
        });
      });
      
      setSubtaskComments(commentsBySubtask);
    } catch (e) {
      console.error('Ошибка загрузки комментариев:', e);
    }
  };

  const addTopicToServer = async (topic) => {
    const { data, error } = await supabase
      .from('todo_topics')
      .insert([{
        ...topic,
        created_by: currentEmployee.id,
        created_by_name: `${currentEmployee.first_name} ${currentEmployee.last_name}`,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString()
      }])
      .select();
    
    if (error) throw error;
    return data[0];
  };

  const updateTopicOnServer = async (id, updates) => {
    const { data, error } = await supabase
      .from('todo_topics')
      .update({
        ...updates,
        updated_at: new Date().toISOString()
      })
      .eq('id', id)
      .select();
    
    if (error) throw error;
    return data[0];
  };

  const deleteTopicFromServer = async (id) => {
    const { error } = await supabase
      .from('todo_topics')
      .delete()
      .eq('id', id);
    
    if (error) throw error;
  };

  const addSubtaskToServer = async (subtask) => {
    const { data, error } = await supabase
      .from('todo_subtasks')
      .insert([{
        ...subtask,
        created_by: currentEmployee.id,
        created_by_name: `${currentEmployee.first_name} ${currentEmployee.last_name}`,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString()
      }])
      .select();
    
    if (error) throw error;
    return data[0];
  };

  const updateSubtaskOnServer = async (id, updates) => {
    const { data, error } = await supabase
      .from('todo_subtasks')
      .update({
        ...updates,
        updated_at: new Date().toISOString()
      })
      .eq('id', id)
      .select();
    
    if (error) throw error;
    return data[0];
  };

  const deleteSubtaskFromServer = async (id) => {
    const { error } = await supabase
      .from('todo_subtasks')
      .delete()
      .eq('id', id);
    
    if (error) throw error;
  };

  const addCommentToServer = async (comment) => {
    const { data, error } = await supabase
      .from('todo_comments')
      .insert([{
        ...comment,
        employee_id: currentEmployee.id,
        employee_name: `${currentEmployee.first_name} ${currentEmployee.last_name}`,
        created_at: new Date().toISOString()
      }])
      .select();
    
    if (error) throw error;
    return data[0];
  };

  // Функция добавления новой темы
  const handleAddTopic = async () => {
    if (!newTopic.title.trim()) {
      showNotificationMessage('Введите название темы', 'error');
      return;
    }

    try {
      const topic = {
        title: newTopic.title.trim(),
        description: newTopic.description.trim(),
        category: newTopic.category,
        priority: newTopic.priority,
        deadline: newTopic.deadline || null,
        is_completed: false,
        progress: 0
      };

      await addTopicToServer(topic);
      setNewTopic({
        title: '',
        description: '',
        category: 'Общие',
        priority: 'medium',
        deadline: ''
      });
      setShowAddTopic(false);
      showNotificationMessage('Тема добавлена', 'success');
    } catch (e) {
      console.error('Ошибка добавления темы:', e);
      showNotificationMessage('Ошибка добавления темы', 'error');
    }
  };

  // Функция добавления новой подтемы
  const handleAddSubtask = async () => {
    if (!newSubtask.title.trim() || !newSubtask.topic_id) {
      showNotificationMessage('Введите название подтемы и выберите тему', 'error');
      return;
    }

    try {
      const subtask = {
        topic_id: newSubtask.topic_id,
        title: newSubtask.title.trim(),
        description: newSubtask.description.trim(),
        points: parseInt(newSubtask.points) || 2,
        priority: newSubtask.priority,
        is_completed: false,
        completed_by: null,
        completed_at: null,
        completion_comment: null
      };

      await addSubtaskToServer(subtask);
      setNewSubtask({
        topic_id: '',
        title: '',
        description: '',
        points: 2,
        priority: 'medium'
      });
      setShowAddSubtask(false);
      showNotificationMessage('Подтема добавлена', 'success');
    } catch (e) {
      console.error('Ошибка добавления подтемы:', e);
      showNotificationMessage('Ошибка добавления подтемы', 'error');
    }
  };

  // Функция переключения статуса подтемы
  const handleToggleSubtask = async (subtask) => {
    if (!currentEmployee) {
      showNotificationMessage('Войдите в систему для отметки задач', 'warning');
      return;
    }

    try {
      if (subtask.is_completed) {
        // Если подтема уже выполнена, снимаем отметку
        const updatedSubtask = await updateSubtaskOnServer(subtask.id, {
          is_completed: false,
          completed_by: null,
          completed_at: null,
          completion_comment: null
        });

        // Вычитаем баллы и рейтинг
        const currentPoints = currentEmployee.points || 0;
        const currentRating = currentEmployee.rating || 0;
        const pointsToSubtract = subtask.points || 2;
        const ratingToSubtract = 1;

        const newPoints = Math.max(0, currentPoints - pointsToSubtract);
        const newRating = Math.max(0, currentRating - ratingToSubtract);

        await updateEmployeePoints(currentEmployee.id, newPoints);
        await updateEmployeeRating(currentEmployee.id, newRating);
        await loadCurrentEmployeeData(currentEmployee.id);
        await loadEmployees();

        // Обновляем локальное состояние
        setSubtasks(prev => prev.map(s => s.id === subtask.id ? updatedSubtask : s));

        showNotificationMessage(`Подтема отменена. Снято ${pointsToSubtract} баллов`, 'info');
      } else {
        // Если подтема новая, отмечаем как выполненную
        // Показываем модалку для комментария
        const comment = window.prompt('Оставьте комментарий о выполнении подтемы (необязательно):', '');
        
        const updatedSubtask = await updateSubtaskOnServer(subtask.id, {
          is_completed: true,
          completed_by: `${currentEmployee.first_name} ${currentEmployee.last_name}`,
          completed_at: new Date().toISOString(),
          completion_comment: comment || null
        });

        // Начисляем баллы и рейтинг
        const pointsEarned = subtask.points || 2;
        const ratingEarned = 1;
        const newPoints = (currentEmployee.points || 0) + pointsEarned;
        const newRating = (currentEmployee.rating || 0) + ratingEarned;

        await updateEmployeePoints(currentEmployee.id, newPoints);
        await updateEmployeeRating(currentEmployee.id, newRating);
        await loadCurrentEmployeeData(currentEmployee.id);
        await loadEmployees();

        // Добавляем в историю
        const historyItem = {
          date: new Date().toLocaleDateString('ru-RU'),
          timestamp: new Date().toISOString(),
          checklist_type: 'To-Do List',
          employee_id: currentEmployee.id,
          employee_name: `${currentEmployee.first_name} ${currentEmployee.last_name}`,
          employee_position: currentEmployee.position,
          points_earned: pointsEarned,
          task_description: `Подтема: ${subtask.title} (Тема: ${topics.find(t => t.id === subtask.topic_id)?.title || 'Неизвестно'})`
        };

        await addHistoryToServer(historyItem);
        setHistory(prev => [historyItem, ...prev]);

        // Обновляем локальное состояние
        setSubtasks(prev => prev.map(s => s.id === subtask.id ? updatedSubtask : s));

        // Проверяем, все ли подтемы в теме выполнены
        const topicSubtasks = subtasks.filter(s => s.topic_id === subtask.topic_id && s.id !== subtask.id);
        const allSubtasks = [...topicSubtasks, updatedSubtask];
        const allCompleted = allSubtasks.every(s => s.is_completed);
        
        if (allCompleted) {
          const topic = topics.find(t => t.id === subtask.topic_id);
          if (topic && !topic.is_completed) {
            await updateTopicOnServer(topic.id, {
              is_completed: true,
              completed_at: new Date().toISOString(),
              progress: 100
            });
            await loadTopics();
            showNotificationMessage(`Тема "${topic.title}" полностью выполнена!`, 'success');
          }
        }

        showNotificationMessage(`Подтема выполнена! +${pointsEarned} баллов, +${ratingEarned} рейтинг`, 'success');
      }
    } catch (e) {
      console.error('Ошибка обновления подтемы:', e);
      showNotificationMessage('Ошибка обновления подтемы', 'error');
    }
  };

  // Функция добавления комментария
  const handleAddComment = async (subtaskId) => {
    if (!newComment.trim()) {
      showNotificationMessage('Введите комментарий', 'error');
      return;
    }

    try {
      const comment = {
        subtask_id: subtaskId,
        comment: newComment.trim(),
        employee_id: currentEmployee.id
      };

      await addCommentToServer(comment);
      setNewComment('');
      await loadComments();
      showNotificationMessage('Комментарий добавлен', 'success');
    } catch (e) {
      console.error('Ошибка добавления комментария:', e);
      showNotificationMessage('Ошибка добавления комментария', 'error');
    }
  };

  // Функция удаления темы
  const handleDeleteTopic = async (id) => {
    if (!window.confirm('Удалить тему и все подтемы?')) return;

    try {
      // Сначала удаляем все подтемы
      const topicSubtasks = subtasks.filter(s => s.topic_id === id);
      for (const subtask of topicSubtasks) {
        await deleteSubtaskFromServer(subtask.id);
      }

      // Затем удаляем тему
      await deleteTopicFromServer(id);
      
      setTopics(prev => prev.filter(t => t.id !== id));
      setSubtasks(prev => prev.filter(s => s.topic_id !== id));
      
      showNotificationMessage('Тема и все подтемы удалены', 'success');
    } catch (e) {
      console.error('Ошибка удаления темы:', e);
      showNotificationMessage('Ошибка удаления темы', 'error');
    }
  };

  // Функция удаления подтемы
  const handleDeleteSubtask = async (id) => {
    if (!window.confirm('Удалить подтему?')) return;

    try {
      await deleteSubtaskFromServer(id);
      setSubtasks(prev => prev.filter(s => s.id !== id));
      showNotificationMessage('Подтема удалена', 'success');
    } catch (e) {
      console.error('Ошибка удаления подтемы:', e);
      showNotificationMessage('Ошибка удаления подтемы', 'error');
    }
  };

  // Функция для расчета прогресса темы
  const calculateTopicProgress = (topicId) => {
    const topicSubtasks = subtasks.filter(s => s.topic_id === topicId);
    if (topicSubtasks.length === 0) return 0;
    
    const completedSubtasks = topicSubtasks.filter(s => s.is_completed).length;
    return Math.round((completedSubtasks / topicSubtasks.length) * 100);
  };

  // Функция для получения всех подтем темы
  const getSubtasksForTopic = (topicId) => {
    return subtasks.filter(s => s.topic_id === topicId);
  };

  // Функция для получения приоритета
  const getPriorityInfo = (priorityValue) => {
    return priorities.find(p => p.value === priorityValue) || priorities[1];
  };

  // Функция для загрузки истории
  const addHistoryToServer = async (historyItem) => {
    const { data, error } = await supabase
      .from('history')
      .insert([historyItem])
      .select();
    
    if (error) throw error;
    return data[0];
  };

  // Функция для загрузки сотрудников
  const loadEmployees = async () => {
    try {
      const { data, error } = await supabase
        .from('employees')
        .select('*')
        .order('points', { ascending: false });
      
      if (error) {
        console.error('Ошибка загрузки:', error);
        throw error;
      }
      
      
      const safeEmployees = (data || []).map(emp => ({
        id: emp.id || 0,
        first_name: emp.first_name || 'Неизвестно',
        last_name: emp.last_name || '',
        position: emp.position || '',
        points: emp.points || 0,
        rating: emp.rating || 0,
        phone: emp.phone || '',
        pin: emp.pin || '',
        is_admin: emp.is_admin || false,
        avatar_data: emp.avatar_data || null,
        avatar_url: emp.avatar_url || null
      }));
      
      setEmployees(safeEmployees);
      
    } catch (e) {
      console.error('Ошибка загрузки сотрудников:', e);
      showNotificationMessage('Ошибка загрузки списка сотрудников', 'error');
    }
  };

  const addEmployeeToServer = async (employee) => {
    const { data, error } = await supabase.from('employees').insert([employee]).select();
    if (error) throw error;
    return data[0];
  };

  const deleteEmployeeFromServer = async (id) => {
    const { error } = await supabase.from('employees').delete().eq('id', id);
    if (error) throw error;
  };

  const updateEmployeeProfile = async (employeeId, updates) => {
    const { error } = await supabase.from('employees').update(updates).eq('id', employeeId);
    if (error) throw error;
  };

  const loadHistory = async () => {
    try {
      const { data, error } = await supabase.from('history').select('*').order('created_at', { ascending: false });
      if (error) throw error;
      setHistory(data || []);
    } catch (e) {
      console.error(e);
      showNotificationMessage('Ошибка загрузки истории', 'error');
    }
  };

  // Улучшенная функция загрузки сообщений чата с JOIN к таблице сотрудников
  const loadChatMessages = async () => {
    try {
      const { data, error } = await supabase
        .from('chat_messages')
        .select(`
          *,
          employees (
            first_name,
            last_name,
            position,
            avatar_data,
            avatar_url
          )
        `)
        .order('created_at', { ascending: false });
      
      if (error) throw error;
      
      // Обрабатываем данные с информацией о сотрудниках
      const messagesWithEmployeeData = (data || []).map(message => {
        const employee = message.employees;
        return {
          ...message,
          employee_name: employee ? `${employee.first_name} ${employee.last_name}` : 'Неизвестно',
          employee_position: employee?.position || '',
          employee_avatar_data: employee?.avatar_data || null,
          employee_avatar_url: employee?.avatar_url || null
        };
      });
      
      setChatMessages(messagesWithEmployeeData);
    } catch (e) {
      console.error('Ошибка загрузки чата:', e);
      // Если JOIN не работает, загружаем обычным способом
      try {
        const { data, error } = await supabase
          .from('chat_messages')
          .select('*')
          .order('created_at', { ascending: false });
        
        if (error) throw error;
        
        // Вручную связываем сообщения с данными сотрудников
        const messagesWithEmployeeData = (data || []).map(message => {
          const employee = employees.find(emp => emp.id === message.employee_id);
          return {
            ...message,
            employee_name: employee ? `${employee.first_name} ${employee.last_name}` : 'Неизвестно',
            employee_position: employee?.position || '',
            employee_avatar_data: employee?.avatar_data || null,
            employee_avatar_url: employee?.avatar_url || null
          };
        });
        
        setChatMessages(messagesWithEmployeeData);
      } catch (fallbackError) {
        console.error('Ошибка загрузки чата (fallback):', fallbackError);
        showNotificationMessage('Ошибка загрузки чата', 'error');
      }
    }
  };

  const addChatMessageToServer = async (message) => {
    const messageToSend = {
      text: message.text,
      employee_id: currentEmployee.id,
      employee_name: `${currentEmployee.first_name} ${currentEmployee.last_name}`,
      employee_position: currentEmployee.position,
      has_image: message.has_image,
      image_data: message.image_data,
      timestamp: new Date().toISOString(),
      date: new Date().toLocaleDateString('ru-RU'),
      time: new Date().toLocaleTimeString('ru-RU', { hour: '2-digit', minute: '2-digit' })
    };
    
    const { data, error } = await supabase
      .from('chat_messages')
      .insert([messageToSend])
      .select();
    
    if (error) throw error;
    
    // Создаем сообщение с полными данными сотрудника
    const messageWithEmployeeData = {
      ...data[0],
      employee_name: `${currentEmployee.first_name} ${currentEmployee.last_name}`,
      employee_position: currentEmployee.position,
      employee_avatar_data: currentEmployee.avatar_data || null,
      employee_avatar_url: currentEmployee.avatar_url || null
    };
    
    return messageWithEmployeeData;
  };

  const deleteChatMessageFromServer = async (id) => {
    const { error } = await supabase.from('chat_messages').delete().eq('id', id);
    if (error) throw error;
  };

  const handleLogin = async (e) => {
    if (e) e.preventDefault();
    if (!loginPhone.trim() || !loginPin.trim()) {
      showNotificationMessage('Введите телефон и PIN-код', 'error');
      return;
    }

    try {
      const { data, error } = await supabase
        .from('employees')
        .select('*')
        .eq('phone', loginPhone.trim())
        .eq('pin', loginPin.trim())
        .single();

      if (error || !data) {
        showNotificationMessage('Неверный телефон или PIN-код', 'error');
        return;
      }

      const employeeData = {
        ...data,
        rating: data.rating || 0,
        is_admin: data.is_admin || false,
        avatar_data: data.avatar_data || null,
        avatar_url: data.avatar_url || null
      };

      setCurrentEmployee(employeeData);
      setProfileData(employeeData);
      setShowLogin(false);
      setLoginPhone('');
      setLoginPin('');
      showNotificationMessage(`Добро пожаловать, ${data.first_name}!`, 'success');
      
      localStorage.setItem('currentEmployee', JSON.stringify(employeeData));
    } catch (e) {
      console.error(e);
      showNotificationMessage('Ошибка входа', 'error');
    }
  };

  const handleLogout = () => {
    setCurrentEmployee(null);
    setShowLogin(true);
    setShowProfile(false);
    setShowAdminPanel(false);
    localStorage.removeItem('currentEmployee');
    showNotificationMessage('Вы вышли из системы', 'success');
  };

  const handleSaveProfile = async () => {
    try {
      await updateEmployeeProfile(currentEmployee.id, profileData);
      const updatedEmployee = { ...currentEmployee, ...profileData };
      setCurrentEmployee(updatedEmployee);
      localStorage.setItem('currentEmployee', JSON.stringify(updatedEmployee));
      setEditingProfile(false);
      showNotificationMessage('Профиль обновлен', 'success');
    } catch (e) {
      console.error(e);
      showNotificationMessage('Ошибка сохранения профиля', 'error');
    }
  };

  useEffect(() => {
    const savedEmployee = localStorage.getItem('currentEmployee');
    if (savedEmployee) {
      const employee = JSON.parse(savedEmployee);
      const employeeWithDefaults = {
        ...employee,
        rating: employee.rating || 0,
        is_admin: employee.is_admin || false,
        avatar_data: employee.avatar_data || null,
        avatar_url: employee.avatar_url || null
      };
      setCurrentEmployee(employeeWithDefaults);
      setProfileData(employeeWithDefaults);
      setShowLogin(false);
    }
  }, []);

  useEffect(() => {
    if (!currentEmployee) return;

    const ch1 = supabase.channel('checklists-changes')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'checklists' }, loadAllChecklists)
      .subscribe();
    const ch2 = supabase.channel('employees-changes')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'employees' }, loadEmployees)
      .subscribe();
    const ch3 = supabase.channel('history-changes')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'history' }, loadHistory)
      .subscribe();
    const ch4 = supabase.channel('chat-changes')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'chat_messages' }, loadChatMessages)
      .subscribe();
    const ch5 = supabase.channel('topics-changes')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'todo_topics' }, loadTopics)
      .subscribe();
    const ch6 = supabase.channel('subtasks-changes')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'todo_subtasks' }, loadSubtasks)
      .subscribe();
    const ch7 = supabase.channel('comments-changes')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'todo_comments' }, loadComments)
      .subscribe();
    
    return () => { 
      ch1.unsubscribe(); 
      ch2.unsubscribe(); 
      ch3.unsubscribe(); 
      ch4.unsubscribe();
      ch5.unsubscribe();
      ch6.unsubscribe();
      ch7.unsubscribe();
    };
  // eslint-disable-next-line react-hooks/exhaustive-deps -- временно, исправим при разбиении App.js на части
  }, [currentEmployee]);

  useEffect(() => {
    document.title = "Бар «На дне» — Чек-листы";
    
    if (currentEmployee) {
      (async () => {
        await loadAllChecklists();
        await loadEmployees();
        await loadHistory();
        await loadChatMessages();
        await loadTopics();
        await loadSubtasks();
        await loadComments();
        await loadStoreItems();
        await loadPurchasedItems();
        checkMonthReset();
        setupDailyReset();
      })();
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps -- временно, исправим при разбиении App.js на части
  }, [currentEmployee]);

  useEffect(() => {
    if (currentEmployee && employees.length > 0) {
      const updatedEmployee = employees.find(emp => emp.id === currentEmployee.id);
      if (updatedEmployee && updatedEmployee.points !== currentEmployee.points) {
        setCurrentEmployee(updatedEmployee);
        localStorage.setItem('currentEmployee', JSON.stringify(updatedEmployee));
      }
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps -- временно, исправим при разбиении App.js на части
  }, [employees, activeTab]);

  const setupDailyReset = () => {
    const now = new Date();
    const currentTime = now.getHours() * 60 + now.getMinutes();
    const resetTime = 10 * 60;
    const minutesUntilReset = currentTime >= resetTime ? (24 * 60 - currentTime) + resetTime : resetTime - currentTime;
    setTimeout(() => {
      resetAllChecklists();
      setInterval(resetAllChecklists, 24 * 60 * 60 * 1000);
    }, minutesUntilReset * 60 * 1000);
  };

  const resetAllChecklists = async () => {
    try {
      const reset = (list) => list.map(i => ({ ...i, completed: false, completedBy: null }));
      const r1 = reset(openingWeekday);
      const r2 = reset(closingWeekday);
      const r3 = reset(openingWeekend);
      const r4 = reset(closingWeekend);
      await updateChecklistOnServer('openingWeekday', r1);
      await updateChecklistOnServer('closingWeekday', r2);
      await updateChecklistOnServer('openingWeekend', r3);
      await updateChecklistOnServer('closingWeekend', r4);
      setOpeningWeekday(r1); setClosingWeekday(r2); setOpeningWeekend(r3); setClosingWeekend(r4);
      setCompletedToday({});
      showNotificationMessage('Чек-листы сброшены на новый день!', 'success');
    } catch (e) {
      console.error(e);
      showNotificationMessage('Ошибка при сбросе чек-листов', 'error');
    }
  };

  const checkMonthReset = () => {
    const currentMonth = new Date().getMonth();
    const storedMonth = localStorage.getItem('currentMonth');
    if (storedMonth !== String(currentMonth)) {
      resetPoints();
      localStorage.setItem('currentMonth', String(currentMonth));
    }
  };

  const resetPoints = async () => {
    try {
      const updated = employees.map(e => ({ ...e, points: 0 }));
      for (const e of updated) await updateEmployeePoints(e.id, 0);
      setEmployees(updated);
    } catch (e) { console.error(e); }
  };

  const getCurrentChecklist = () => {
    switch (activeTab) {
      case 'openingWeekday': return openingWeekday;
      case 'closingWeekday': return closingWeekday;
      case 'openingWeekend': return openingWeekend;
      case 'closingWeekend': return closingWeekend;
      default: return [];
    }
  };

  const getActiveTabTitle = (tab = activeTab) => {
    switch (tab) {
      case 'openingWeekday': return 'Открытие будни';
      case 'closingWeekday': return 'Закрытие будни';
      case 'openingWeekend': return 'Открытие выходные';
      case 'closingWeekend': return 'Закрытие выходные';
      case 'employees': return 'Сотрудники';
      case 'history': return 'История';
      case 'chat': return 'Общий чат';
      case 'profile': return 'Мой профиль';
      case 'admin': return 'Админ-панель';
      case 'store': return 'Магазин';
      case 'todo': return 'To-Do List с темами';
      default: return '';
    }
  };

  const showRandomPhrase = () => {
    const phrases = [
      'Ты красавчик, все делаешь правильно!',
      'Красава!',
      'Пушка!',
      'Все сделано!',
      'Теперь можно и покурить!',
      'Идеально!',
      'Супер работа!',
      'Молодец!',
      'Отлично справляешься!',
      'Просто бог бара!'
    ];
    const text = phrases[Math.floor(Math.random() * phrases.length)];
    showNotificationMessage(`Задание выполнено!\n${text}`, 'success');
  };

  const checkAllItemsCompleted = (list, tabName) => {
    if (list.length === 0) return false;
    const allCompleted = list.every(i => i.completed);
    const prev = prevCompletionState.current[tabName];
    if (allCompleted && !prev) {
      showRandomPhrase();
      handleChecklistCompletion(tabName);
    }
    prevCompletionState.current[tabName] = allCompleted;
    return allCompleted;
  };

  const handleChecklistCompletion = async (checklistType) => {
    if (!currentEmployee) return;

    const today = new Date().toLocaleDateString('ru-RU');
    const checklistKey = `${checklistType}_${today}`;
    
    if (completedToday[checklistKey]) {
      showNotificationMessage('Вы уже получали награду за этот чек-лист сегодня', 'warning');
      return;
    }

    try {
      const newPoints = (currentEmployee.points || 0) + 10;
      
      await updateEmployeePoints(currentEmployee.id, newPoints);
      await loadCurrentEmployeeData(currentEmployee.id);
      await loadEmployees();

      setCompletedToday(prev => ({
        ...prev,
        [checklistKey]: true
      }));

      const historyItem = {
        date: today,
        timestamp: new Date().toISOString(),
        checklist_type: getActiveTabTitle(checklistType),
        employee_id: currentEmployee.id,
        employee_name: `${currentEmployee.first_name} ${currentEmployee.last_name}`,
        employee_position: currentEmployee.position,
        points_earned: 10
      };
      
      await addHistoryToServer(historyItem);
      setHistory(prev => [historyItem, ...prev]);
      
      showNotificationMessage(`Баллы начислены! Вы получили 10 баллов`, 'success');
    } catch (e) {
      console.error(e);
      showNotificationMessage('Ошибка начисления баллов', 'error');
    }
  };

  const setCurrentChecklist = async (newChecklist) => {
    try {
      switch (activeTab) {
        case 'openingWeekday':
          setOpeningWeekday(newChecklist);
          await updateChecklistOnServer('openingWeekday', newChecklist);
          checkAllItemsCompleted(newChecklist, 'openingWeekday');
          break;
        case 'closingWeekday':
          setClosingWeekday(newChecklist);
          await updateChecklistOnServer('closingWeekday', newChecklist);
          checkAllItemsCompleted(newChecklist, 'closingWeekday');
          break;
        case 'openingWeekend':
          setOpeningWeekend(newChecklist);
          await updateChecklistOnServer('openingWeekend', newChecklist);
          checkAllItemsCompleted(newChecklist, 'openingWeekend');
          break;
        case 'closingWeekend':
          setClosingWeekend(newChecklist);
          await updateChecklistOnServer('closingWeekend', newChecklist);
          checkAllItemsCompleted(newChecklist, 'closingWeekend');
          break;
        default:
          break;
      }
    } catch (e) {
      console.error(e);
      showNotificationMessage('Ошибка сохранения изменений', 'error');
    }
  };

  const addChecklistItem = async () => {
    if (!checklistItem.trim()) return showNotificationMessage('Введите пункт чек-листа', 'error');
    const newItem = {
      id: Date.now().toString(),
      text: checklistItem.trim(),
      completed: false,
      date: new Date().toLocaleDateString('ru-RU'),
      completedBy: null
    };
    const list = [...getCurrentChecklist(), newItem];
    await setCurrentChecklist(list);
    setChecklistItem('');
    setShowAddForm(false);
    showNotificationMessage('Пункт добавлен', 'success');
  };

  const toggleChecklistItem = async (id) => {
    if (!currentEmployee) {
      showNotificationMessage('Войдите в систему для отметки заданий', 'warning');
      return;
    }

    const list = getCurrentChecklist().map(i =>
      i.id === id ? { 
        ...i, 
        completed: !i.completed, 
        completedBy: !i.completed ? `${currentEmployee.first_name} ${currentEmployee.last_name}` : null 
      } : i
    );
    await setCurrentChecklist(list);
  };

  const deleteChecklistItem = async (id) => {
    if (!window.confirm('Удалить пункт?')) return;
    const list = getCurrentChecklist().filter(i => i.id !== id);
    await setCurrentChecklist(list);
    showNotificationMessage('Пункт удалён', 'success');
  };

  const loadAllChecklists = async () => {
    try {
      const { data, error } = await supabase.from('checklists').select('*');
      if (error) throw error;
      const dict = {};
      (data || []).forEach(row => { dict[row.type] = row.items || []; });

      setOpeningWeekday(dict.openingWeekday || []);
      setClosingWeekday(dict.closingWeekday || []);
      setOpeningWeekend(dict.openingWeekend || []);
      setClosingWeekend(dict.closingWeekend || []);

      prevCompletionState.current.openingWeekday = (dict.openingWeekday || []).every(i => i.completed);
      prevCompletionState.current.closingWeekday = (dict.closingWeekday || []).every(i => i.completed);
      prevCompletionState.current.openingWeekend = (dict.openingWeekend || []).every(i => i.completed);
      prevCompletionState.current.closingWeekend = (dict.closingWeekend || []).every(i => i.completed);
    } catch (e) {
      console.error(e);
      showNotificationMessage('Ошибка загрузки чек-листов', 'error');
    }
  };

  const updateChecklistOnServer = async (type, list) => {
    const { error } = await supabase
      .from('checklists')
      .update({ items: list, updated_at: new Date().toISOString() })
      .eq('type', type);
    if (error) throw error;
  };

  const handleManualPoints = async () => {
    if (!manualPoints.employeeId || !manualPoints.points) {
      showNotificationMessage('Выберите сотрудника и укажите баллы', 'error');
      return;
    }

    try {
      const employee = employees.find(e => e.id === parseInt(manualPoints.employeeId));
      
      if (!employee) {
        showNotificationMessage('Сотрудник не найден', 'error');
        return;
      }

      const currentPoints = employee.points || 0;
      const pointsToAdd = parseInt(manualPoints.points);
      const newPoints = currentPoints + pointsToAdd;

      await updateEmployeePoints(manualPoints.employeeId, newPoints);

      if (currentEmployee && currentEmployee.id === parseInt(manualPoints.employeeId)) {
        await loadCurrentEmployeeData(currentEmployee.id);
      }

      await loadEmployees();

      showNotificationMessage(`Начислено ${pointsToAdd} баллов сотруднику ${employee.first_name}`, 'success');
      setManualPoints({ employeeId: '', points: '' });

    } catch (error) {
      console.error('Ошибка:', error);
      showNotificationMessage('Ошибка начисления баллов', 'error');
    }
  };

  // Функция для сброса прогресса текущего чек-листа
  const handleResetChecklistProgress = async () => {
    if (!currentEmployee) {
      showNotificationMessage('Войдите в систему для сброса прогресса', 'warning');
      return;
    }

    // Устанавливаем тип текущего активного чек-листа для сброса
    setResetChecklistType(activeTab);
    setShowResetConfirm(true);
  };

  // Функция подтверждения сброса прогресса
  const confirmResetChecklist = async () => {
    try {
      if (!resetChecklistType) return;

      const resetList = (list) => list.map(item => ({ 
        ...item, 
        completed: false, 
        completedBy: null 
      }));

      let updatedList;
      let setListFunction;

      switch (resetChecklistType) {
        case 'openingWeekday':
          updatedList = resetList(openingWeekday);
          setListFunction = setOpeningWeekday;
          break;
        case 'closingWeekday':
          updatedList = resetList(closingWeekday);
          setListFunction = setClosingWeekday;
          break;
        case 'openingWeekend':
          updatedList = resetList(openingWeekend);
          setListFunction = setOpeningWeekend;
          break;
        case 'closingWeekend':
          updatedList = resetList(closingWeekend);
          setListFunction = setClosingWeekend;
          break;
        default:
          return;
      }

      // Обновляем на сервере
      await updateChecklistOnServer(resetChecklistType, updatedList);

      // Обновляем состояние
      setListFunction(updatedList);

      // Сбрасываем состояние выполненных для этого чек-листа
      const today = new Date().toLocaleDateString('ru-RU');
      const checklistKey = `${resetChecklistType}_${today}`;
      setCompletedToday(prev => {
        const newCompleted = { ...prev };
        delete newCompleted[checklistKey];
        return newCompleted;
      });

      // Сбрасываем состояние завершения
      prevCompletionState.current[resetChecklistType] = false;

      // Закрываем модальное окно и показываем успех
      setShowResetConfirm(false);
      setResetChecklistType(null);
      
      // Показываем сообщение об успехе
      setShowResetSuccess(true);
      setTimeout(() => setShowResetSuccess(false), 3000);

      showNotificationMessage('Прогресс чек-листа успешно сброшен!', 'success');

    } catch (e) {
      console.error('Ошибка сброса прогресса чек-листа:', e);
      showNotificationMessage('Ошибка при сбросе прогресса чек-листа', 'error');
      setShowResetConfirm(false);
      setResetChecklistType(null);
    }
  };

  // Функция для сброса всех чек-листов (админская)
  const resetAllChecklistsAdmin = async () => {
    if (!currentEmployee.is_admin) {
      showNotificationMessage('Только администратор может сбрасывать чек-листы', 'error');
      return;
    }

    if (!window.confirm('Вы уверены, что хотите сбросить ВСЕ чек-листы? Это действие нельзя отменить.')) {
      return;
    }

    try {
      // Сбрасываем все чек-листы
      const resetList = (list) => list.map(item => ({ 
        ...item, 
        completed: false, 
        completedBy: null 
      }));

      const resetOpeningWeekday = resetList(openingWeekday);
      const resetClosingWeekday = resetList(closingWeekday);
      const resetOpeningWeekend = resetList(openingWeekend);
      const resetClosingWeekend = resetList(closingWeekend);

      // Обновляем на сервере
      await updateChecklistOnServer('openingWeekday', resetOpeningWeekday);
      await updateChecklistOnServer('closingWeekday', resetClosingWeekday);
      await updateChecklistOnServer('openingWeekend', resetOpeningWeekend);
      await updateChecklistOnServer('closingWeekend', resetClosingWeekend);

      // Обновляем состояние
      setOpeningWeekday(resetOpeningWeekday);
      setClosingWeekday(resetClosingWeekday);
      setOpeningWeekend(resetOpeningWeekend);
      setClosingWeekend(resetClosingWeekend);

      // Сбрасываем состояние выполненных сегодня
      setCompletedToday({});

      showNotificationMessage('Все чек-листы успешно сброшены!', 'success');
    } catch (e) {
      console.error('Ошибка сброса чек-листов:', e);
      showNotificationMessage('Ошибка при сбросе чек-листов', 'error');
    }
  };

  const deleteChecklistFromServer = async (type) => {
    const { error } = await supabase.from('checklists').delete().eq('type', type);
    if (error) throw error;
  };

  const handleDeleteChecklist = async (type) => {
    if (!currentEmployee.is_admin) {
      showNotificationMessage('Только администратор может удалять чек-листы', 'error');
      return;
    }
    
    if (!window.confirm(`Удалить весь чек-лист "${getActiveTabTitle(type)}"?`)) return;
    
    try {
      await deleteChecklistFromServer(type);
      showNotificationMessage('Чек-лист удален', 'success');
    } catch (e) {
      console.error(e);
      showNotificationMessage('Ошибка удаления чек-листа', 'error');
    }
  };

  // Функции для работы с магазином
  const loadStoreItems = async () => {
    try {
      const { data, error } = await supabase
        .from('shop_items')
        .select('*')
        .order('created_at', { ascending: false });

      if (error) throw error;
      // Удалённые товары помечаются is_active: false — их не показываем
      setStoreItems((data || []).filter(item => item.is_active !== false));
    } catch (e) {
      console.error('Ошибка загрузки товаров:', e);
      showNotificationMessage('Ошибка загрузки товаров магазина', 'error');
    }
  };

  const addStoreItemToServer = async (item) => {
    const { data, error } = await supabase
      .from('shop_items')
      .insert([{
        ...item,
        price: parseInt(item.price),
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString()
      }])
      .select();
    
    if (error) throw error;
    return data[0];
  };

  const updateStoreItemOnServer = async (id, updates) => {
    const { data, error } = await supabase
      .from('shop_items')
      .update({
        ...updates,
        price: parseInt(updates.price),
        updated_at: new Date().toISOString()
      })
      .eq('id', id)
      .select();
    
    if (error) throw error;
    return data[0];
  };

  const deleteStoreItemFromServer = async (id) => {
    try {
      const { error } = await supabase
        .from('shop_items')
        .update({ is_active: false })
        .eq('id', id);
      
      if (error) {
        const { error: deleteError } = await supabase
          .from('shop_items')
          .delete()
          .eq('id', id);
        
        if (deleteError) throw deleteError;
      }
    } catch (e) {
      const { error } = await supabase
        .from('shop_items')
        .delete()
        .eq('id', id);
      
      if (error) throw error;
    }
  };

  const addPurchaseToServer = async (purchase) => {
    const { data, error } = await supabase
      .from('purchases')
      .insert([{
        ...purchase,
        purchase_date: new Date().toISOString()
      }])
      .select();
    
    if (error) throw error;
    return data[0];
  };

  const loadPurchasedItems = async () => {
    try {
      const { data, error } = await supabase
        .from('purchases')
        .select('*')
        .order('purchase_date', { ascending: false })
        .limit(50);
      
      if (error) throw error;
      setPurchasedItems(data || []);
    } catch (e) {
      console.error('Ошибка загрузки истории покупок:', e);
    }
  };

  const purchaseItem = async (item) => {
    if (!currentEmployee) return;

    const currentPoints = currentEmployee.points || 0;
    
    if (currentPoints < item.price) {
      showNotificationMessage('Недостаточно баллов для покупки', 'error');
      return;
    }

    try {
      const newPoints = currentPoints - item.price;
      
      await updateEmployeePoints(currentEmployee.id, newPoints);
      await loadCurrentEmployeeData(currentEmployee.id);
      await loadEmployees();

      const purchase = {
        employee_id: currentEmployee.id,
        employee_name: `${currentEmployee.first_name} ${currentEmployee.last_name}`,
        employee_position: currentEmployee.position,
        item_id: item.id,
        item_name: item.name,
        item_image_url: item.image_url || item.image,
        price: item.price,
        purchase_date: new Date().toISOString()
      };

      await addPurchaseToServer(purchase);
      await loadPurchasedItems();
      
      showNotificationMessage(`Успешная покупка: ${item.name}`, 'success');
      
    } catch (error) {
      console.error('Ошибка покупки:', error);
      showNotificationMessage('Ошибка при покупке товара', 'error');
    }
  };

  const handleAddStoreItem = async () => {
    if (!newStoreItem.name.trim() || !newStoreItem.description.trim() || !newStoreItem.price) {
      showNotificationMessage('Заполните название, описание и цену', 'error');
      return;
    }

    try {
      await addStoreItemToServer(newStoreItem);
      await loadStoreItems();
      setNewStoreItem({
        name: '',
        description: '',
        price: '',
        image: '🛒',
        image_url: '',
        category: 'Напитки'
      });
      showNotificationMessage('Товар добавлен в магазин', 'success');
    } catch (e) {
      console.error(e);
      showNotificationMessage('Ошибка добавления товара', 'error');
    }
  };

  const handleEditStoreItem = async () => {
    if (!editingStoreItem.name.trim() || !editingStoreItem.description.trim() || !editingStoreItem.price) {
      showNotificationMessage('Заполните название, описание и цену', 'error');
      return;
    }

    try {
      await updateStoreItemOnServer(editingStoreItem.id, editingStoreItem);
      await loadStoreItems();
      setEditingStoreItem(null);
      showNotificationMessage('Товар обновлен', 'success');
    } catch (e) {
      console.error(e);
      showNotificationMessage('Ошибка обновления товара', 'error');
    }
  };

  const handleDeleteStoreItem = async (id) => {
    if (!window.confirm('Удалить товар из магазина?')) return;
    
    try {
      await deleteStoreItemFromServer(id);
      await loadStoreItems();
      showNotificationMessage('Товар удален', 'success');
    } catch (e) {
      console.error(e);
      showNotificationMessage('Ошибка удаления товара', 'error');
    }
  };

  const currentChecklist = getCurrentChecklist();
  const completedChecklist = currentChecklist.filter(i => i.completed).length;
  const totalChecklist = currentChecklist.length;
  const allCompleted = totalChecklist > 0 && completedChecklist === totalChecklist;

  const sortedEmployees = [...employees].sort((a, b) => {
    const aRating = a.rating || 0;
    const bRating = b.rating || 0;
    if (bRating !== aRating) return bRating - aRating;
    return (b.points || 0) - (a.points || 0);
  });

  const groupedHistory = history.reduce((acc, item) => {
    (acc[item.date] ||= []).push(item);
    return acc;
  }, {});
  const sortedDates = Object.keys(groupedHistory).sort((a, b) =>
    new Date(b.split('.').reverse().join('-')) - new Date(a.split('.').reverse().join('-'))
  );

  const groupedChatMessages = chatMessages.reduce((acc, item) => {
    (acc[item.date] ||= []).push(item);
    return acc;
  }, {});
  const sortedChatDates = Object.keys(groupedChatMessages).sort((a, b) =>
    new Date(b.split('.').reverse().join('-')) - new Date(a.split('.').reverse().join('-'))
  );

  const isEmployeeActive = (employeeId) => {
    const today = new Date().toLocaleDateString('ru-RU');
    return history.some(item => 
      item.employee_id === employeeId && 
      item.date === today
    );
  };

  const renderMessageContent = (m) => {
    if (m.has_image && m.image_data) {
      return (
        <div className="msg-with-img">
          {m.text && <p>{m.text}</p>}
          <img src={m.image_data} alt="Изображение" className="msg-img" />
        </div>
      );
    }
    if (!m.text) return null;
    const url = /(https?:\/\/[^\s]+)/g;
    const parts = m.text.split(url);
    return (
      <p>
        {parts.map((p, i) =>
          p.match(url) ? (
            <a key={i} href={p} target="_blank" rel="noreferrer" className="link">{p}</a>
          ) : (
            p
          )
        )}
      </p>
    );
  };

  const handleImageSelect = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith('image/')) return showNotificationMessage('Выберите изображение', 'error');
    setImageFile(file);
    const reader = new FileReader();
    reader.onload = (ev) => setImagePreview(ev.target.result);
    reader.readAsDataURL(file);
  };

  const removeImagePreview = () => {
    setImagePreview(null); 
    setImageFile(null);
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const showNotificationMessage = (message, type = 'success') => {
    setNotificationMessage(message);
    setNotificationType(type);
    setShowNotification(true);
    setTimeout(() => setShowNotification(false), 3000);
  };

  // Рендер To-Do List с темами и подтемами
  const renderTodoList = () => {
    const completedTopics = topics.filter(t => t.is_completed).length;
    const totalTopics = topics.length;
    const completedSubtasks = subtasks.filter(s => s.is_completed).length;
    const totalSubtasks = subtasks.length;

    return (
      <motion.section
        key="todo"
        className="section glass"
        variants={slideUp}
        initial="hidden"
        animate="visible"
        exit="exit"
      >
        <div className="section-header">
          <h2>To-Do List с темами</h2>
          {currentEmployee.is_admin && (
            <div style={{ display: 'flex', gap: '10px' }}>
              <motion.button
                className="btn-primary black"
                onClick={() => setShowAddTopic(true)}
                {...tap}
              >
                + Тема
              </motion.button>
              <motion.button
                className="btn-primary black"
                onClick={() => setShowAddSubtask(true)}
                {...tap}
              >
                + Подтема
              </motion.button>
            </div>
          )}
        </div>

        <div className="stats-cards">
          <div className="stat-card glass-weak">
            <span className="stat-number">{totalTopics}</span>
            <span className="stat-label">Темы</span>
          </div>
          <div className="stat-card glass-weak">
            <span className="stat-number completed-count">{completedTopics}</span>
            <span className="stat-label">Выполнено</span>
          </div>
          <div className="stat-card glass-weak">
            <span className="stat-number">{totalSubtasks}</span>
            <span className="stat-label">Подтемы</span>
          </div>
          <div className="stat-card glass-weak">
            <span className="stat-number completed-count">{completedSubtasks}</span>
            <span className="stat-label">Выполнено</span>
          </div>
        </div>

        <AnimatePresence>
          {showAddTopic && (
            <motion.div className="input-container glass-weak" variants={scaleIn} initial="hidden" animate="visible" exit="exit">
              <h3>Новая тема</h3>
              <div className="input-group">
                <label>Название темы *</label>
                <input
                  type="text"
                  placeholder="Введите название темы"
                  value={newTopic.title}
                  onChange={(e) => setNewTopic({...newTopic, title: e.target.value})}
                  className="modal-input"
                />
              </div>
              <div className="input-group">
                <label>Описание</label>
                <textarea
                  placeholder="Описание темы"
                  value={newTopic.description}
                  onChange={(e) => setNewTopic({...newTopic, description: e.target.value})}
                  className="modal-input"
                  rows="3"
                />
              </div>
              <div className="input-group">
                <label>Категория</label>
                <select
                  value={newTopic.category}
                  onChange={(e) => setNewTopic({...newTopic, category: e.target.value})}
                  className="modal-input"
                >
                  {topicCategories.map(cat => (
                    <option key={cat} value={cat}>{cat}</option>
                  ))}
                </select>
              </div>
              <div className="input-group">
                <label>Приоритет</label>
                <select
                  value={newTopic.priority}
                  onChange={(e) => setNewTopic({...newTopic, priority: e.target.value})}
                  className="modal-input"
                >
                  {priorities.map(p => (
                    <option key={p.value} value={p.value}>{p.emoji} {p.label}</option>
                  ))}
                </select>
              </div>
              <div className="input-group">
                <label>Дедлайн (необязательно)</label>
                <input
                  type="date"
                  value={newTopic.deadline}
                  onChange={(e) => setNewTopic({...newTopic, deadline: e.target.value})}
                  className="modal-input"
                />
              </div>
              <div className="form-actions">
                <button className="btn-secondary" onClick={() => setShowAddTopic(false)}>Отмена</button>
                <motion.button className="add-btn black" onClick={handleAddTopic} {...tap}>Добавить тему</motion.button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        <AnimatePresence>
          {showAddSubtask && (
            <motion.div className="input-container glass-weak" variants={scaleIn} initial="hidden" animate="visible" exit="exit">
              <h3>Новая подтема</h3>
              <div className="input-group">
                <label>Тема *</label>
                <select
                  value={newSubtask.topic_id}
                  onChange={(e) => setNewSubtask({...newSubtask, topic_id: e.target.value})}
                  className="modal-input"
                >
                  <option value="">Выберите тему</option>
                  {topics.map(topic => (
                    <option key={topic.id} value={topic.id}>
                      {topic.title} {topic.is_completed ? '✅' : ''}
                    </option>
                  ))}
                </select>
              </div>
              <div className="input-group">
                <label>Название подтемы *</label>
                <input
                  type="text"
                  placeholder="Введите название подтемы"
                  value={newSubtask.title}
                  onChange={(e) => setNewSubtask({...newSubtask, title: e.target.value})}
                  className="modal-input"
                />
              </div>
              <div className="input-group">
                <label>Описание</label>
                <textarea
                  placeholder="Описание подтемы"
                  value={newSubtask.description}
                  onChange={(e) => setNewSubtask({...newSubtask, description: e.target.value})}
                  className="modal-input"
                  rows="2"
                />
              </div>
              <div className="input-group">
                <label>Баллы за выполнение</label>
                <input
                  type="number"
                  min="1"
                  max="10"
                  value={newSubtask.points}
                  onChange={(e) => setNewSubtask({...newSubtask, points: e.target.value})}
                  className="modal-input"
                />
              </div>
              <div className="input-group">
                <label>Приоритет</label>
                <select
                  value={newSubtask.priority}
                  onChange={(e) => setNewSubtask({...newSubtask, priority: e.target.value})}
                  className="modal-input"
                >
                  {priorities.map(p => (
                    <option key={p.value} value={p.value}>{p.emoji} {p.label}</option>
                  ))}
                </select>
              </div>
              <div className="form-actions">
                <button className="btn-secondary" onClick={() => setShowAddSubtask(false)}>Отмена</button>
                <motion.button className="add-btn black" onClick={handleAddSubtask} {...tap}>Добавить подтему</motion.button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {topics.length === 0 ? (
          <div className="empty-state">
            <div className="empty-icon">📋</div>
            <h3>Нет тем</h3>
            <p>Добавьте первую тему в To-Do List</p>
            {currentEmployee.is_admin && (
              <button className="empty-state-btn black" onClick={() => setShowAddTopic(true)}>Добавить тему</button>
            )}
          </div>
        ) : (
          <div className="topics-container">
            {topics.map((topic) => {
              const topicSubtasks = getSubtasksForTopic(topic.id);
              const completedSubtasksCount = topicSubtasks.filter(s => s.is_completed).length;
              const progress = calculateTopicProgress(topic.id);
              const priorityInfo = getPriorityInfo(topic.priority);
              const isExpanded = expandedTopics[topic.id] || false;

              return (
                <motion.div
                  key={topic.id}
                  className={`topic-card glass-weak ${topic.is_completed ? 'completed' : ''}`}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  whileHover={{ scale: 1.01 }}
                >
                  <div className="topic-header" onClick={() => setExpandedTopics({...expandedTopics, [topic.id]: !isExpanded})}>
                    <div className="topic-title-section">
                      <div className="topic-status">
                        {topic.is_completed ? (
                          <span className="topic-completed-badge">✅ Выполнена</span>
                        ) : (
                          <span className="topic-in-progress">📋 В процессе</span>
                        )}
                      </div>
                      <h3 className="topic-title">{topic.title}</h3>
                      <div className="topic-meta">
                        <span className="topic-category">{topic.category}</span>
                        <span className="topic-priority" style={{ color: priorityInfo.color }}>
                          {priorityInfo.emoji} {priorityInfo.label}
                        </span>
                        {topic.deadline && (
                          <span className="topic-deadline">
                            📅 {new Date(topic.deadline).toLocaleDateString('ru-RU')}
                          </span>
                        )}
                      </div>
                    </div>
                    
                    <div className="topic-progress">
                      <div className="progress-bar">
                        <div 
                          className="progress-fill" 
                          style={{ 
                            width: `${progress}%`,
                            backgroundColor: topic.is_completed ? '#10b981' : priorityInfo.color
                          }}
                        />
                      </div>
                      <span className="progress-text">
                        {completedSubtasksCount}/{topicSubtasks.length} подтем ({progress}%)
                      </span>
                      <button className="expand-btn">
                        {isExpanded ? '▲' : '▼'}
                      </button>
                    </div>
                  </div>

                  <AnimatePresence>
                    {isExpanded && (
                      <motion.div
                        className="topic-content"
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: 'auto' }}
                        exit={{ opacity: 0, height: 0 }}
                      >
                        {topic.description && (
                          <p className="topic-description">{topic.description}</p>
                        )}
                        
                        <div className="subtasks-section">
                          <h4>Подтемы ({topicSubtasks.length})</h4>
                          
                          {topicSubtasks.length === 0 ? (
                            <p className="no-subtasks">Нет подтем</p>
                          ) : (
                            <div className="subtasks-list">
                              {topicSubtasks.map((subtask) => {
                                const subtaskPriority = getPriorityInfo(subtask.priority);
                                const comments = subtaskComments[subtask.id] || [];
                                const showSubtaskComments = showComments[subtask.id] || false;

                                return (
                                  <motion.div
                                    key={subtask.id}
                                    className={`subtask-item ${subtask.is_completed ? 'completed' : ''}`}
                                    whileHover={{ x: 5 }}
                                  >
                                    <div className="subtask-main">
                                      <motion.button
                                        className={`checkbox ${subtask.is_completed ? 'checked' : ''}`}
                                        onClick={() => handleToggleSubtask(subtask)}
                                        {...tap}
                                        disabled={!currentEmployee}
                                      >
                                        {subtask.is_completed && (
                                          <motion.svg
                                            width="14"
                                            height="14"
                                            viewBox="0 0 24 24"
                                            fill="none"
                                            stroke="currentColor"
                                            strokeWidth="3"
                                            initial={{ pathLength: 0 }}
                                            animate={{ pathLength: 1 }}
                                            transition={{ duration: 0.3 }}
                                          >
                                            <polyline points="20 6 9 17 4 12"></polyline>
                                          </motion.svg>
                                        )}
                                      </motion.button>
                                      
                                      <div className="subtask-info">
                                        <div className="subtask-header">
                                          <span className="subtask-title">{subtask.title}</span>
                                          <span className="subtask-points" title="Баллы за выполнение">
                                            +{subtask.points} баллов
                                          </span>
                                          <span className="subtask-priority" style={{ color: subtaskPriority.color }}>
                                            {subtaskPriority.emoji}
                                          </span>
                                        </div>
                                        
                                        {subtask.description && (
                                          <p className="subtask-description">{subtask.description}</p>
                                        )}
                                        
                                        {subtask.is_completed && (
                                          <div className="subtask-completion-info">
                                            <span className="completed-by">
                                              Выполнено: {subtask.completed_by}
                                            </span>
                                            <span className="completed-at">
                                              {new Date(subtask.completed_at).toLocaleDateString('ru-RU')}
                                            </span>
                                            {subtask.completion_comment && (
                                              <div className="completion-comment">
                                                <strong>Комментарий:</strong> {subtask.completion_comment}
                                              </div>
                                            )}
                                          </div>
                                        )}
                                        
                                        {/* Комментарии к подтеме */}
                                        <div className="subtask-comments-section">
                                          <button 
                                            className="show-comments-btn"
                                            onClick={() => setShowComments({
                                              ...showComments,
                                              [subtask.id]: !showSubtaskComments
                                            })}
                                          >
                                            💬 Комментарии ({comments.length})
                                          </button>
                                          
                                          <AnimatePresence>
                                            {showSubtaskComments && (
                                              <motion.div
                                                className="comments-container"
                                                initial={{ opacity: 0, height: 0 }}
                                                animate={{ opacity: 1, height: 'auto' }}
                                                exit={{ opacity: 0, height: 0 }}
                                              >
                                                {comments.map((comment, index) => (
                                                  <div key={index} className="comment-item">
                                                    <div className="comment-header">
                                                      <div className="comment-author">
                                                        {comment.employee_avatar ? (
                                                          <img 
                                                            src={comment.employee_avatar} 
                                                            alt="Аватар" 
                                                            className="comment-avatar"
                                                          />
                                                        ) : (
                                                          <div className="comment-avatar-placeholder">
                                                            {comment.employee_name?.[0]}
                                                          </div>
                                                        )}
                                                        <div>
                                                          <div className="comment-author-name">
                                                            {comment.employee_name}
                                                          </div>
                                                          <div className="comment-author-position">
                                                            {comment.employee_position}
                                                          </div>
                                                        </div>
                                                      </div>
                                                      <span className="comment-time">
                                                        {new Date(comment.created_at).toLocaleDateString('ru-RU')}
                                                      </span>
                                                    </div>
                                                    <p className="comment-text">{comment.comment}</p>
                                                  </div>
                                                ))}
                                                
                                                {/* Форма добавления комментария */}
                                                <div className="add-comment-form">
                                                  <textarea
                                                    placeholder="Оставьте комментарий..."
                                                    value={newComment}
                                                    onChange={(e) => setNewComment(e.target.value)}
                                                    className="comment-input"
                                                    rows="2"
                                                  />
                                                  <motion.button
                                                    className="btn-primary black"
                                                    onClick={() => handleAddComment(subtask.id)}
                                                    {...tap}
                                                    disabled={!newComment.trim()}
                                                  >
                                                    Добавить
                                                  </motion.button>
                                                </div>
                                              </motion.div>
                                            )}
                                          </AnimatePresence>
                                        </div>
                                      </div>
                                      
                                      {currentEmployee.is_admin && (
                                        <motion.button
                                          className="delete-subtask-btn"
                                          onClick={() => handleDeleteSubtask(subtask.id)}
                                          {...tap}
                                          title="Удалить подтему"
                                        >
                                          🗑️
                                        </motion.button>
                                      )}
                                    </div>
                                  </motion.div>
                                );
                              })}
                            </div>
                          )}
                        </div>
                        
                        <div className="topic-actions">
                          {currentEmployee.is_admin && (
                            <>
                              <motion.button
                                className="btn-secondary"
                                onClick={() => setEditingTopic(topic)}
                                {...tap}
                              >
                                ✏️ Редактировать
                              </motion.button>
                              <motion.button
                                className="btn-secondary danger"
                                onClick={() => handleDeleteTopic(topic.id)}
                                {...tap}
                              >
                                🗑️ Удалить тему
                              </motion.button>
                            </>
                          )}
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </motion.div>
              );
            })}
          </div>
        )}
      </motion.section>
    );
  };

  if (showLogin || !currentEmployee) {
    return (
      <div className="app login-screen">
        <motion.div 
          className="login-container glass"
          variants={scaleIn}
          initial="hidden"
          animate="visible"
        >
          <div className="login-header">
            <img src="/logo.png" alt="Логотип бара" className="login-logo" />
            <h1>Бар «На дне»</h1>
            <p>Вход в систему</p>
          </div>

          <form onSubmit={handleLogin} className="login-form">
            <div className="input-group">
              <label>Номер телефона</label>
              <input
                type="tel"
                placeholder="+7 XXX XXX XX XX"
                value={loginPhone}
                onChange={(e) => setLoginPhone(e.target.value)}
                className="modal-input"
                required
              />
            </div>
            <div className="input-group">
              <label>PIN-код</label>
              <input
                type="password"
                placeholder="Введите PIN-код"
                value={loginPin}
                onChange={(e) => setLoginPin(e.target.value)}
                className="modal-input"
                maxLength="4"
                required
              />
            </div>
            <motion.button 
              type="submit" 
              className="btn-primary black login-btn"
              {...tap}
            >
              Войти
            </motion.button>
          </form>

          <div className="login-footer">
            <p>Обратитесь к администратору для получения доступа</p>
          </div>
        </motion.div>

        <AnimatePresence>
          {showNotification && (
            <motion.div className={`notification ${notificationType} glass-strong`} variants={fade} initial="hidden" animate="visible" exit="exit">
              <div className="notification-content">
                <div className="notification-message">
                  {notificationMessage.split('\n').map((line, i) => <p key={i}>{line}</p>)}
                </div>
                <button className="notification-close" onClick={() => setShowNotification(false)}>✕</button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    );
  }

  return (
    <div className="app">
      <motion.header
        className={`header glass ${allCompleted ? 'completed' : ''}`}
        variants={fade}
        initial="hidden"
        animate="visible"
      >
        <div className="header-content">
          <motion.button
            className="mobile-menu-btn"
            onClick={() => setShowMobileMenu(true)}
            {...tap}
          >
            <span></span><span></span><span></span>
          </motion.button>

          <div className="logo-section">
            <div className="logo">
              <img src="/logo.png" alt="Логотип бара" className="logo-image" />
            </div>
            <div className="header-text">
              <h1>Бар «На дне»</h1>
              <p className="header-subtitle">{getActiveTabTitle()}</p>
              <AnimatePresence>
                {allCompleted && (
                  <motion.p
                    className="completed-text"
                    variants={scaleIn}
                    initial="hidden"
                    animate="visible"
                    exit="exit"
                  >
                    Все задачи выполнены!
                  </motion.p>
                )}
              </AnimatePresence>
            </div>
          </div>

          <div className="header-right">
            <motion.div className="header-stats" layout>
              <span className="stats-number">
                {activeTab === 'employees' || activeTab === 'history'
                  ? employees.length
                  : activeTab === 'chat'
                  ? chatMessages.length
                  : activeTab === 'profile'
                  ? currentEmployee.rating || 0
                  : activeTab === 'store'
                  ? currentEmployee.points || 0
                  : activeTab === 'todo'
                  ? topics.filter(t => t.is_completed).length + '/' + topics.length
                  : `${completedChecklist}/${totalChecklist}`}
              </span>
              <span className="stats-label">
                {activeTab === 'employees' ? 'сотрудники' :
                 activeTab === 'history' ? 'записи' :
                 activeTab === 'chat' ? 'сообщения' :
                 activeTab === 'profile' ? 'рейтинг' :
                 activeTab === 'store' ? 'баллы' :
                 activeTab === 'todo' ? 'выполнено' : 'выполнено'}
              </span>
            </motion.div>

            <motion.div className="user-profile" {...tap} onClick={() => setShowProfile(true)}>
              <div className="user-avatar">
                {currentEmployee.avatar_data ? (
                  <img src={currentEmployee.avatar_data} alt="Аватар" className="avatar-image" />
                ) : currentEmployee.avatar_url ? (
                  <img src={currentEmployee.avatar_url} alt="Аватар" className="avatar-image" />
                ) : (
                  <div className="avatar-placeholder">
                    {currentEmployee.first_name?.[0]}{currentEmployee.last_name?.[0]}
                  </div>
                )}
              </div>
              <div className="user-info">
                <span className="user-name">{currentEmployee.first_name} {currentEmployee.last_name}</span>
                <span className="user-position">{currentEmployee.position}</span>
                <span className="user-points">Баллы: {currentEmployee.points || 0}</span>
                <span className="user-rating">Рейтинг: {currentEmployee.rating || 0}</span>
              </div>
            </motion.div>
          </div>
        </div>
      </motion.header>

      <AnimatePresence>
        {showMobileMenu && (
          <motion.div
            className="mobile-menu-overlay"
            variants={fade}
            initial="hidden"
            animate="visible"
            exit="exit"
            onClick={() => setShowMobileMenu(false)}
          >
            <motion.div
              className="mobile-menu-left glass-strong"
              variants={slideInLeft}
              initial="hidden"
              animate="visible"
              exit="exit"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="mobile-menu-header">
                <div className="mobile-logo">
                  <img src="/logo.png" alt="Логотип бара" className="mobile-logo-image" />
                  <span>Бар «На дне»</span>
                </div>
                <button className="close-menu" onClick={() => setShowMobileMenu(false)}>✕</button>
              </div>
              
              <div className="mobile-tabs">
                <motion.button
                  className="mobile-tab checklist-selector-btn"
                  onClick={() => setShowChecklistSelector(true)}
                  {...tap}
                >
                  Чек-листы
                </motion.button>
                
                {[
                  ['employees', 'Сотрудники'],
                  ['history', 'История'],
                  ['chat', 'Общий чат'],
                  ['store', 'Магазин'],
                  ['todo', 'To-Do List с темами']
                ].map(([key, label]) => (
                  <motion.button
                    key={key}
                    className={`mobile-tab ${activeTab === key ? 'active' : ''}`}
                    onClick={() => { setActiveTab(key); setShowMobileMenu(false); }}
                    {...tap}
                  >
                    {label}
                  </motion.button>
                ))}
              </div>

              <div className="mobile-user-section">
                <div className="mobile-user-info">
                  <div className="mobile-user-avatar">
                    {currentEmployee.avatar_data ? (
                      <img src={currentEmployee.avatar_data} alt="Аватар" className="avatar-image" />
                    ) : currentEmployee.avatar_url ? (
                      <img src={currentEmployee.avatar_url} alt="Аватар" className="avatar-image" />
                    ) : (
                      <div className="avatar-placeholder">
                        {currentEmployee.first_name?.[0]}{currentEmployee.last_name?.[0]}
                      </div>
                    )}
                  </div>
                  <div>
                    <div className="mobile-user-name">{currentEmployee.first_name} {currentEmployee.last_name}</div>
                    <div className="mobile-user-position">{currentEmployee.position}</div>
                    <div className="mobile-user-rating">Рейтинг: {currentEmployee.rating || 0}</div>
                    <div className="mobile-user-points">Баллы: {currentEmployee.points || 0}</div>
                  </div>
                </div>
                <button className="mobile-logout-btn" onClick={handleLogout}>
                  Выйти из системы
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {showChecklistSelector && (
          <motion.div
            className="modal-overlay"
            variants={fade}
            initial="hidden"
            animate="visible"
            exit="exit"
          >
            <motion.div
              className="modal glass-strong"
              variants={scaleIn}
              initial="hidden"
              animate="visible"
              exit="exit"
            >
              <div className="modal-header">
                <h2>Выбор чек-листа</h2>
                <button className="close-modal-btn" onClick={() => setShowChecklistSelector(false)}>✕</button>
              </div>
              <div className="modal-body">
                <div className="checklist-selection">
                  <h3 className="checklist-category">Будние дни</h3>
                  <div className="checklist-buttons">
                    <motion.button
                      className="checklist-option-btn"
                      onClick={() => { 
                        setActiveTab('openingWeekday'); 
                        setShowChecklistSelector(false);
                        setShowMobileMenu(false);
                      }}
                      {...tap}
                      {...hover}
                    >
                      <span className="checklist-text">Открытие смены</span>
                    </motion.button>
                    <motion.button
                      className="checklist-option-btn"
                      onClick={() => { 
                        setActiveTab('closingWeekday'); 
                        setShowChecklistSelector(false);
                        setShowMobileMenu(false);
                      }}
                      {...tap}
                      {...hover}
                    >
                      <span className="checklist-text">Закрытие смены</span>
                    </motion.button>
                  </div>

                  <h3 className="checklist-category">Выходные дни</h3>
                  <div className="checklist-buttons">
                    <motion.button
                      className="checklist-option-btn"
                      onClick={() => { 
                        setActiveTab('openingWeekend'); 
                        setShowChecklistSelector(false);
                        setShowMobileMenu(false);
                      }}
                      {...tap}
                      {...hover}
                    >
                      <span className="checklist-text">Открытие смены</span>
                    </motion.button>
                    <motion.button
                      className="checklist-option-btn"
                      onClick={() => { 
                        setActiveTab('closingWeekend'); 
                        setShowChecklistSelector(false);
                        setShowMobileMenu(false);
                      }}
                      {...tap}
                      {...hover}
                    >
                      <span className="checklist-text">Закрытие смены</span>
                    </motion.button>
                  </div>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Модальное окно подтверждения сброса прогресса */}
      <AnimatePresence>
        {showResetConfirm && (
          <motion.div
            className="modal-overlay"
            variants={fade}
            initial="hidden"
            animate="visible"
            exit="exit"
          >
            <motion.div
              className="modal glass-strong reset-checklist-modal"
              variants={scaleIn}
              initial="hidden"
              animate="visible"
              exit="exit"
            >
              <div className="modal-header">
                <h2>Сброс прогресса</h2>
                <button className="close-modal-btn" onClick={() => setShowResetConfirm(false)}>✕</button>
              </div>
              <div className="modal-body">
                <div className="warning-icon">⚠️</div>
                <p>Вы уверены, что хотите сбросить прогресс чек-листа "{getActiveTabTitle(resetChecklistType)}"?</p>
                <p>Все выполненные задания будут отмечены как невыполненные. Это действие нельзя отменить.</p>
              </div>
              <div className="modal-footer">
                <button className="btn-secondary cancel-btn" onClick={() => setShowResetConfirm(false)}>
                  Отмена
                </button>
                <motion.button
                  className="btn-primary black reset-confirm-btn"
                  onClick={confirmResetChecklist}
                  {...tap}
                >
                  Сбросить прогресс
                </motion.button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      <main className="main-content">
        <AnimatePresence mode="wait">
          {activeTab === 'employees' && (
            <motion.section
              key="employees"
              className="section glass"
              variants={slideUp}
              initial="hidden"
              animate="visible"
              exit="exit"
            >
              <div className="section-header">
                <h2>Команда бара</h2>
                {currentEmployee.is_admin && (
                  <motion.button
                    className="add-employee-btn plus-btn black"
                    onClick={() => setShowEmployeeModal(true)}
                    {...tap}
                  >
                    +
                  </motion.button>
                )}
              </div>

              {employees.length === 0 ? (
                <div className="empty-state">
                  <div className="empty-icon">👥</div>
                  <h3>Нет сотрудников</h3>
                  <p>Добавьте первого сотрудника</p>
                  {currentEmployee.is_admin && (
                    <button className="empty-state-btn black" onClick={() => setShowEmployeeModal(true)}>Добавить</button>
                  )}
                </div>
              ) : (
                <div className="employees-modern-container">
                  <div className="leaderboard-podium">
                    {sortedEmployees.slice(0, 3).map((employee, index) => (
                      <motion.div 
                        key={employee.id}
                        className={`podium-card podium-${index + 1}`}
                        initial={{ opacity: 0, y: 50 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: index * 0.2 }}
                        whileHover={{ scale: 1.05 }}
                      >
                        <div className="podium-rank">{index + 1}</div>
                        <div className="podium-avatar">
                          {employee.avatar_data ? (
                            <img src={employee.avatar_data} alt="Аватар" />
                          ) : employee.avatar_url ? (
                            <img src={employee.avatar_url} alt="Аватар" />
                          ) : (
                            <div className="avatar-placeholder">
                              {employee.first_name?.[0]}{employee.last_name?.[0]}
                            </div>
                          )}
                        </div>
                        <h4 className="podium-name">{employee.first_name} {employee.last_name}</h4>
                        <p className="podium-position">{employee.position}</p>
                        <div className="podium-stats">
                          <div className="podium-stat">
                            <span className="stat-icon">⭐</span>
                            <span className="stat-value">{employee.rating || 0}</span>
                          </div>
                          <div className="podium-stat">
                            <span className="stat-icon">🏆</span>
                            <span className="stat-value">{employee.points || 0}</span>
                          </div>
                        </div>
                        {isEmployeeActive(employee.id) && (
                          <div className="podium-activity"></div>
                        )}
                      </motion.div>
                    ))}
                  </div>

                  <div className="employees-grid">
                    {sortedEmployees.slice(3).map((employee, index) => {
                      const isActive = isEmployeeActive(employee.id);
                      return (
                        <motion.div
                          key={employee.id}
                          className={`employee-compact-card ${isActive ? 'active' : ''}`}
                          initial={{ opacity: 0, y: 20 }}
                          animate={{ opacity: 1, y: 0 }}
                          transition={{ delay: (index + 3) * 0.05 }}
                          whileHover={{ 
                            scale: 1.02,
                            y: -5,
                            transition: { duration: 0.2 }
                          }}
                        >
                          <div className="employee-compact-header">
                            <div className="employee-rank">#{index + 4}</div>
                            {isActive && <div className="activity-pulse"></div>}
                            {currentEmployee.is_admin && (
                              <motion.button
                                className="delete-btn-compact"
                                onClick={() => {
                                  if (window.confirm('Удалить сотрудника?')) {
                                    deleteEmployeeFromServer(employee.id)
                                      .then(() => {
                                        setEmployees(prev => prev.filter(e => e.id !== employee.id));
                                        showNotificationMessage('Сотрудник удалён', 'success');
                                      })
                                      .catch(() => showNotificationMessage('Ошибка удаления', 'error'));
                                  }
                                }}
                                {...tap}
                              >
                                ×
                              </motion.button>
                            )}
                          </div>

                          <div className="employee-compact-main">
                            <div className="employee-compact-avatar">
                              {employee.avatar_data ? (
                                <img src={employee.avatar_data} alt="Аватар" />
                              ) : employee.avatar_url ? (
                                <img src={employee.avatar_url} alt="Аватар" />
                              ) : (
                                <div className="employee-avatar-placeholder">
                                  {employee.first_name?.[0]}{employee.last_name?.[0]}
                                </div>
                              )}
                            </div>
                            <div className="employee-compact-info">
                              <h4 className="employee-compact-name">
                                {employee.first_name} {employee.last_name}
                              </h4>
                              <p className="employee-compact-position">{employee.position}</p>
                            </div>
                          </div>

                          <div className="employee-compact-stats">
                            <div className="stat-compact">
                              <div className="stat-icon">⭐</div>
                              <div className="stat-value">{employee.rating || 0}</div>
                              <div className="stat-label">Рейтинг</div>
                            </div>
                            <div className="stat-compact">
                              <div className="stat-icon">🏆</div>
                              <div className="stat-value">{employee.points || 0}</div>
                              <div className="stat-label">Баллы</div>
                            </div>
                            <div className="stat-compact">
                              <div className="stat-icon">📊</div>
                              <div className="stat-value">
                                {history.filter(h => h.employee_id === employee.id).length}
                              </div>
                              <div className="stat-label">Задач</div>
                            </div>
                          </div>
                        </motion.div>
                      );
                    })}
                  </div>
                </div>
              )}
            </motion.section>
          )}

          {activeTab === 'history' && (
            <motion.section
              key="history"
              className="section glass"
              variants={slideUp}
              initial="hidden"
              animate="visible"
              exit="exit"
            >
              <div className="section-header">
                <h2>История активности</h2>
                <div className="history-stats">
                  Всего выполнено: {history.filter(h => h.employee_id === currentEmployee.id).length}
                </div>
              </div>

              <div className="history-timeline">
                {sortedDates.map(date => (
                  <div key={date} className="timeline-day">
                    <div className="timeline-date">
                      <h4>{date}</h4>
                    </div>
                    {groupedHistory[date].map((item, index) => (
                      <motion.div
                        key={item.timestamp ?? index}
                        className="timeline-item glass-weak"
                        variants={fadeUp}
                        initial="hidden"
                        animate="visible"
                      >
                        <div className="timeline-content">
                          <div className="timeline-header">
                            <span className="timeline-type">{item.checklist_type}</span>
                            <span className="timeline-time">
                              {new Date(item.timestamp).toLocaleTimeString('ru-RU', { 
                                hour: '2-digit', minute: '2-digit' 
                              })}
                            </span>
                          </div>
                          <div className="timeline-meta">
                            <span className="timeline-employee">
                              {item.employee_name} • {item.employee_position}
                            </span>
                            {item.points_earned && (
                              <span className="timeline-points">+{item.points_earned} баллов</span>
                            )}
                          </div>
                        </div>
                      </motion.div>
                    ))}
                  </div>
                ))}
              </div>
            </motion.section>
          )}

          {activeTab === 'chat' && (
            <motion.section
              key="chat"
              className="section glass"
              variants={slideUp}
              initial="hidden"
              animate="visible"
              exit="exit"
            >
              <div className="section-header">
                <h2>Общий чат</h2>
                <div className="current-user-badge">
                  Вы: {currentEmployee.first_name} {currentEmployee.last_name}
                </div>
              </div>

              <div className="imessage-container">
                <div className="chat-messages-imessage">
                  {chatMessages.length === 0 ? (
                    <div className="empty-state-imessage">
                      <div className="empty-icon">💬</div>
                      <h3>Чат пуст</h3>
                      <p>Напишите первое сообщение</p>
                    </div>
                  ) : (
                    sortedChatDates.map(date => (
                      <div key={date} className="chat-day-imessage">
                        <div className="chat-date-header-imessage">
                          <span className="date-text">{date}</span>
                        </div>
                        {groupedChatMessages[date].map((m, i) => {
                          const isOwnMessage = m.employee_id === currentEmployee.id;
                          return (
                            <motion.div 
                              key={m.id ?? i} 
                              className={`message-imessage ${isOwnMessage ? 'outgoing' : 'incoming'}`}
                              variants={fadeUp}
                              initial="hidden"
                              animate="visible"
                            >
                              {!isOwnMessage && (
                                <div className="message-avatar-imessage">
                                  {m.employee_avatar_data ? (
                                    <img src={m.employee_avatar_data} alt="Аватар" />
                                  ) : m.employee_avatar_url ? (
                                    <img src={m.employee_avatar_url} alt="Аватар" />
                                  ) : (
                                    <div className="avatar-placeholder-imessage">
                                      {m.employee_name?.[0]}{m.employee_name?.split(' ')[1]?.[0]}
                                    </div>
                                  )}
                                </div>
                              )}
                              
                              <div className="message-content-imessage">
                                {!isOwnMessage && (
                                  <div className="message-header-imessage">
                                    <span className="message-author-imessage">{m.employee_name}</span>
                                    <span className="message-position-imessage">{m.employee_position}</span>
                                  </div>
                                )}
                                
                                <div className="message-bubble-imessage">
                                  {renderMessageContent(m)}
                                  <span className="message-time-imessage">{m.time}</span>
                                </div>
                              </div>

                              {(currentEmployee.id === m.employee_id || currentEmployee.is_admin) && (
                                <motion.button
                                  className="delete-message-btn-imessage"
                                  onClick={() => {
                                    if (!m.id) return;
                                    if (window.confirm('Удалить сообщение?')) {
                                      deleteChatMessageFromServer(m.id)
                                        .then(() => {
                                          setChatMessages(prev => prev.filter(x => x.id !== m.id));
                                          showNotificationMessage('Сообщение удалено', 'success');
                                        })
                                        .catch(() => showNotificationMessage('Ошибка удаления сообщения', 'error'));
                                    }
                                  }}
                                  {...tap}
                                  title="Удалить сообщение"
                                >
                                  🗑️
                                </motion.button>
                              )}
                            </motion.div>
                          );
                        })}
                      </div>
                    ))
                  )}
                </div>

                <div className="chat-input-container-imessage">
                  <div className="chat-input-group-imessage">
                    <div className="chat-textarea-container-imessage">
                      <textarea
                        className="chat-textarea-imessage"
                        placeholder="iMessage"
                        value={newChatMessage}
                        onChange={(e) => setNewChatMessage(e.target.value)}
                        rows={1}
                        onKeyPress={(e) => {
                          if (e.key === 'Enter' && !e.shiftKey) {
                            e.preventDefault();
                            if (newChatMessage.trim() || imageFile) {
                              document.querySelector('.chat-send-btn-imessage')?.click();
                            }
                          }
                        }}
                      />
                      {imagePreview && (
                        <div className="image-preview-imessage">
                          <img src={imagePreview} alt="Превью" />
                          <button className="remove-image-btn-imessage" onClick={removeImagePreview} title="Удалить изображение">
                            ✕
                          </button>
                        </div>
                      )}
                    </div>
                    <div className="chat-actions-imessage">
                      <input
                        type="file"
                        ref={fileInputRef}
                        accept="image/*"
                        onChange={handleImageSelect}
                        className="file-input-imessage"
                        id="file-input-imessage"
                      />
                      <label htmlFor="file-input-imessage" className="file-input-label-imessage" title="Прикрепить изображение">
                        📎
                      </label>
                      <motion.button 
                        className="chat-send-btn-imessage" 
                        onClick={async () => {
                          if (!newChatMessage.trim() && !imageFile) {
                            showNotificationMessage('Введите сообщение или добавьте изображение', 'error');
                            return;
                          }
                          try {
                            const message = {
                              text: newChatMessage.trim(),
                              employee_id: currentEmployee.id,
                              has_image: !!imageFile,
                              image_data: imagePreview,
                              timestamp: new Date().toISOString(),
                              date: new Date().toLocaleDateString('ru-RU'),
                              time: new Date().toLocaleTimeString('ru-RU', { hour: '2-digit', minute: '2-digit' })
                            };
                            const savedMessage = await addChatMessageToServer(message);
                            setChatMessages(prev => [savedMessage, ...prev]);
                            setNewChatMessage('');
                            removeImagePreview();
                            showNotificationMessage('Сообщение отправлено', 'success');
                          } catch (e) {
                            console.error(e);
                            showNotificationMessage('Ошибка отправки сообщения', 'error');
                          }
                        }} 
                        {...tap}
                        disabled={!newChatMessage.trim() && !imageFile}
                      >
                        ↑
                      </motion.button>
                    </div>
                  </div>
                </div>
              </div>
            </motion.section>
          )}

          {activeTab === 'todo' && renderTodoList()}

          {activeTab === 'store' && (
            <motion.section
              key="store"
              className="section glass premium-store"
              variants={premiumSlideUp}
              initial="hidden"
              animate="visible"
              exit="exit"
            >
              <div className="premium-store-header">
                <div className="store-header-content">
                  <div className="store-title-section">
                    <motion.h2 
                      className="premium-store-title"
                      initial={{ opacity: 0, x: -20 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: 0.2 }}
                    >
                      Магазин баллов
                    </motion.h2>
                  </div>
                  
                  <motion.div 
                    className="premium-user-balance"
                    initial={{ opacity: 0, scale: 0.8 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ delay: 0.4, type: "spring" }}
                    whileHover={{ scale: 1.05 }}
                  >
                    <div className="balance-content">
                      <span className="balance-label">Ваш баланс</span>
                      <span className="balance-amount">{currentEmployee.points || 0}</span>
                      <span className="balance-unit">баллов</span>
                    </div>
                  </motion.div>
                </div>
              </div>

              {storeItems.length === 0 ? (
                <motion.div 
                  className="empty-store-premium"
                  initial={{ opacity: 0, scale: 0.8 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ delay: 0.5 }}
                >
                  <div className="empty-store-icon">🛍️</div>
                  <h3>Товары не найдены</h3>
                  <p>Магазин пока пуст</p>
                </motion.div>
              ) : (
                <motion.div 
                  className="compact-products-grid"
                  variants={staggerPremium}
                  initial="hidden"
                  animate="visible"
                >
                  {storeItems.map((item, index) => (
                    <motion.div
                      key={item.id}
                      className="product-card-compact"
                      variants={premiumSlideUp}
                      {...cardHover}
                      onClick={() => purchaseItem(item)}
                      style={{ 
                        animationDelay: `${index * 0.1}s`,
                        perspective: '1000px'
                      }}
                    >
                      <div className="product-card-compact-inner">
                        <div className="product-image-compact">
                          <div className="image-container-compact">
                            {item.image_url ? (
                              <img 
                                src={item.image_url} 
                                alt={item.name}
                                className="product-image-main-compact"
                                onError={(e) => {
                                  e.target.style.display = 'none';
                                  const emoji = e.target.nextSibling;
                                  if (emoji) emoji.style.display = 'flex';
                                }}
                              />
                            ) : null}
                            <div className={`product-emoji-compact ${item.image_url ? 'fallback' : ''}`}>
                              {item.image}
                            </div>
                          </div>
                        </div>

                        <div className="product-info-compact">
                          <h3 className="product-title-compact">{item.name}</h3>
                          
                          <div className="product-footer-compact">
                            <div className="price-section-compact">
                              <span className="price-amount-compact">{item.price}</span>
                              <span className="price-currency-compact">баллов</span>
                            </div>
                            
                            <div className="product-actions-compact">
                              <motion.button
                                className={`buy-btn-compact ${currentEmployee.points >= item.price ? 'available' : 'disabled'}`}
                                onClick={(e) => {
                                  e.stopPropagation();
                                  purchaseItem(item);
                                }}
                                whileHover={currentEmployee.points >= item.price ? { 
                                  scale: 1.1,
                                  backgroundColor: "#10b981"
                                } : {}}
                                whileTap={{ scale: 0.9 }}
                              >
                                {currentEmployee.points >= item.price ? (
                                  <span className="buy-btn-content-compact">
                                    Купить
                                  </span>
                                ) : (
                                  <span className="locked-icon">🔒</span>
                                )}
                              </motion.button>
                            </div>
                          </div>
                        </div>

                        <div className="card-shadow-compact"></div>
                      </div>
                    </motion.div>
                  ))}
                </motion.div>
              )}

              <div className="purchase-history-section">
                <h3>История покупок</h3>
                {purchasedItems.length === 0 ? (
                  <div className="empty-purchase-history">
                    <p>Покупок пока нет</p>
                  </div>
                ) : (
                  <div className="purchase-history-list">
                    {purchasedItems.slice(0, 10).map((purchase, index) => (
                      <motion.div
                        key={purchase.id || index}
                        className="purchase-history-item"
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: index * 0.1 }}
                      >
                        <div className="purchase-item-info">
                          <div className="purchase-item-image">
                            {purchase.item_image_url ? (
                              <img src={purchase.item_image_url} alt={purchase.item_name} />
                            ) : (
                              <div className="purchase-item-emoji">{purchase.item_image_url || '🛒'}</div>
                            )}
                          </div>
                          <div className="purchase-item-details">
                            <h4>{purchase.item_name}</h4>
                            <p>{purchase.employee_name} • {new Date(purchase.purchase_date).toLocaleDateString('ru-RU')}</p>
                          </div>
                        </div>
                        <div className="purchase-item-price">-{purchase.price} баллов</div>
                      </motion.div>
                    ))}
                  </div>
                )}
              </div>
            </motion.section>
          )}

          {['openingWeekday', 'closingWeekday', 'openingWeekend', 'closingWeekend'].includes(activeTab) && (
            <motion.section
              key={activeTab}
              className="section glass"
              variants={slideUp}
              initial="hidden"
              animate="visible"
              exit="exit"
            >
              <motion.button
                className="toggle-form-btn black"
                onClick={() => setShowAddForm(!showAddForm)}
                {...tap}
              >
                {showAddForm ? 'Скрыть' : 'Добавить в чек-лист'}
              </motion.button>

              <AnimatePresence>
                {showAddForm && (
                  <motion.div className="input-container glass-weak" variants={scaleIn} initial="hidden" animate="visible" exit="exit">
                    <h3>Новый пункт для {getActiveTabTitle()}</h3>
                    <textarea
                      className="text-input"
                      placeholder="Добавить в чек-лист"
                      value={checklistItem}
                      onChange={(e) => setChecklistItem(e.target.value)}
                      rows={3}
                    />
                    <div className="form-actions">
                      <button className="btn-secondary" onClick={() => setShowAddForm(false)}>Отмена</button>
                      <motion.button className="add-btn black" onClick={addChecklistItem} {...tap}>Добавить</motion.button>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>

              <div className={`stats-cards ${allCompleted ? 'completed' : ''}`}>
                <div className="stat-card glass-weak">
                  <span className="stat-number">{totalChecklist}</span>
                  <span className="stat-label">Всего</span>
                </div>
                <div className="stat-card glass-weak">
                  <span className="stat-number completed-count">{completedChecklist}</span>
                  <span className="stat-label">Выполнено</span>
                </div>
                <div className="stat-card glass-weak">
                  <span className="stat-number remaining-count">{Math.max(totalChecklist - completedChecklist, 0)}</span>
                  <span className="stat-label">Осталось</span>
                </div>
              </div>

              {totalChecklist > 0 && (
                <div className="progress-container glass-weak">
                  <div className="progress-bar">
                    <motion.div
                      className="progress-fill"
                      initial={{ width: 0 }}
                      animate={{ width: `${(completedChecklist / totalChecklist) * 100}%` }}
                      transition={{ type: 'spring', stiffness: 220, damping: 24 }}
                    />
                  </div>
                  <div className="progress-text">
                    {Math.round((completedChecklist / totalChecklist) * 100)}% выполнено
                  </div>
                </div>
              )}

              <div className="checklist-container">
                <div className="checklist-header">
                  <h3>{getActiveTabTitle()}</h3>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                    <AnimatePresence>
                      {allCompleted && (
                        <motion.div className="completion-badge" variants={scaleIn} initial="hidden" animate="visible" exit="exit">
                          Все выполнено!
                        </motion.div>
                      )}
                    </AnimatePresence>
                    
                    {/* Кнопка сброса прогресса */}
                    <motion.button
                      className="reset-checklist-btn"
                      onClick={handleResetChecklistProgress}
                      {...tap}
                    >
                      <span className="btn-icon">🔄</span>
                      <span className="btn-text">Сбросить прогресс</span>
                    </motion.button>
                  </div>
                </div>

                {currentChecklist.length === 0 ? (
                  <div className="empty-state">
                    <div className="empty-icon">📝</div>
                    <h3>Чек-лист пуст</h3>
                    <p>Добавьте первый пункт выше</p>
                    <button className="empty-state-btn black" onClick={() => setShowAddForm(true)}>Добавить в чек-лист</button>
                  </div>
                ) : (
                  <div className="checklist-items">
                    {currentChecklist.map((item) => (
                      <motion.div
                        key={item.id}
                        className={`checklist-item glass-weak ${item.completed ? 'completed' : ''}`}
                        layout
                        whileHover={{ scale: 1.01 }}
                        transition={{ type: 'spring', stiffness: 300, damping: 22 }}
                      >
                        <motion.button
                          className={`checkbox ${item.completed ? 'checked' : ''}`}
                          onClick={() => toggleChecklistItem(item.id)}
                          aria-label={item.completed ? 'Отметить как невыполненное' : 'Отметить как выполненное'}
                          {...tap}
                        >
                          {item.completed && (
                            <motion.svg
                              width="14"
                              height="14"
                              viewBox="0 0 24 24"
                              fill="none"
                              stroke="currentColor"
                              strokeWidth="3"
                              initial={{ pathLength: 0 }}
                              animate={{ pathLength: 1 }}
                              transition={{ duration: 0.3 }}
                            >
                              <polyline points="20 6 9 17 4 12"></polyline>
                            </motion.svg>
                          )}
                        </motion.button>
                        <div className="item-main">
                          <p className={`item-text ${item.completed ? 'completed-text' : ''}`}>{item.text}</p>
                          <div className="item-meta">
                            <span className="item-date">{item.date}</span>
                            {item.completed && item.completedBy && (
                              <span className="completed-badge">Выполнено: {item.completedBy}</span>
                            )}
                          </div>
                        </div>
                        {currentEmployee.is_admin && (
                          <motion.button
                            className="delete-item-btn"
                            onClick={() => deleteChecklistItem(item.id)}
                            aria-label="Удалить пункт"
                            {...tap}
                          >
                            🗑️
                          </motion.button>
                        )}
                      </motion.div>
                    ))}
                  </div>
                )}
              </div>

              {/* Сообщение об успешном сбросе */}
              <AnimatePresence>
                {showResetSuccess && (
                  <motion.div
                    className="reset-success-message"
                    variants={scaleIn}
                    initial="hidden"
                    animate="visible"
                    exit="exit"
                  >
                    <span className="reset-success-icon">✅</span>
                    <p>Прогресс чек-листа успешно сброшен!</p>
                  </motion.div>
                )}
              </AnimatePresence>
            </motion.section>
          )}
        </AnimatePresence>
      </main>

      <AnimatePresence>
        {showEmployeeModal && (
          <motion.div className="modal-overlay" variants={fade} initial="hidden" animate="visible" exit="exit">
            <motion.div className="modal glass-strong" variants={scaleIn} initial="hidden" animate="visible" exit="exit">
              <div className="modal-header">
                <h2>Добавить сотрудника</h2>
                <button className="close-modal-btn" onClick={() => setShowEmployeeModal(false)}>✕</button>
              </div>
              <div className="modal-body">
                <div className="input-group">
                  <label>Имя</label>
                  <input
                    className="modal-input"
                    type="text"
                    placeholder="Введите имя"
                    value={newEmployee.firstName}
                    onChange={(e) => setNewEmployee({ ...newEmployee, firstName: e.target.value })}
                  />
                </div>
                <div className="input-group">
                  <label>Фамилия</label>
                  <input
                    className="modal-input"
                    type="text"
                    placeholder="Введите фамилию"
                    value={newEmployee.lastName}
                    onChange={(e) => setNewEmployee({ ...newEmployee, lastName: e.target.value })}
                  />
                </div>
                <div className="input-group">
                  <label>Должность</label>
                  <input
                    className="modal-input"
                    type="text"
                    placeholder="Введите должность"
                    value={newEmployee.position}
                    onChange={(e) => setNewEmployee({ ...newEmployee, position: e.target.value })}
                  />
                </div>
                <div className="input-group">
                  <label>Телефон</label>
                  <input
                    className="modal-input"
                    type="tel"
                    placeholder="+7 XXX XXX XX XX"
                    value={newEmployee.phone}
                    onChange={(e) => setNewEmployee({ ...newEmployee, phone: e.target.value })}
                  />
                </div>
                <div className="input-group">
                  <label>PIN-код (4 цифры)</label>
                  <input
                    className="modal-input"
                    type="password"
                    placeholder="XXXX"
                    value={newEmployee.pin}
                    onChange={(e) => setNewEmployee({ ...newEmployee, pin: e.target.value })}
                    maxLength="4"
                  />
                </div>
              </div>
              <div className="modal-footer">
                <button className="btn-secondary" onClick={() => setShowEmployeeModal(false)}>Отмена</button>
                <motion.button
                  className="btn-primary black"
                  onClick={async () => {
                    if (!newEmployee.firstName.trim() || !newEmployee.lastName.trim() || 
                        !newEmployee.position.trim() || !newEmployee.phone.trim() || !newEmployee.pin.trim())
                      return showNotificationMessage('Заполните все поля', 'error');
                    
                    if (!/^\d{4}$/.test(newEmployee.pin)) 
                      return showNotificationMessage('PIN-код должен состоять из 4 цифр', 'error');

                    const employee = {
                      first_name: newEmployee.firstName.trim(),
                      last_name: newEmployee.lastName.trim(),
                      position: newEmployee.position.trim(),
                      phone: newEmployee.phone.trim(),
                      pin: newEmployee.pin.trim(),
                      points: 0,
                      rating: 0,
                      join_date: new Date().toLocaleDateString('ru-RU')
                    };
                    try {
                      const saved = await addEmployeeToServer(employee);
                      setEmployees(prev => [...prev, saved]);
                      setShowEmployeeModal(false);
                      setNewEmployee({ firstName: '', lastName: '', position: '', phone: '', pin: '', isAdmin: false });
                      showNotificationMessage('Сотрудник добавлен', 'success');
                    } catch {
                      showNotificationMessage('Ошибка добавления', 'error');
                    }
                  }}
                  {...tap}
                >
                  Сохранить
                </motion.button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {showProfile && (
          <motion.div
            className="modal-overlay"
            variants={fade}
            initial="hidden"
            animate="visible"
            exit="exit"
          >
            <motion.div
              className="modal glass-strong profile-modal"
              variants={scaleIn}
              initial="hidden"
              animate="visible"
              exit="exit"
            >
              <div className="modal-header">
                <h2>Мой профиль</h2>
                <button className="close-modal-btn" onClick={() => { 
                  setShowProfile(false); 
                  setEditingProfile(false);
                  setShowAdminPanel(false);
                }}>✕</button>
              </div>
              <div className="modal-body">
                {showAdminPanel ? (
                  <div className="admin-panel-content">
                    <div className="section-header">
                      <h2>Административная панель</h2>
                      <span className="admin-badge">Администратор</span>
                    </div>

                    <div className="admin-tabs">
                      <button 
                        className={`admin-tab ${adminAction === 'addUser' ? 'active' : ''}`}
                        onClick={() => setAdminAction('addUser')}
                      >
                        Добавить пользователя
                      </button>
                      <button 
                        className={`admin-tab ${adminAction === 'managePoints' ? 'active' : ''}`}
                        onClick={() => setAdminAction('managePoints')}
                      >
                        Управление баллами
                      </button>
                      <button 
                        className={`admin-tab ${adminAction === 'manageChecklists' ? 'active' : ''}`}
                        onClick={() => setAdminAction('manageChecklists')}
                      >
                        Управление чек-листами
                      </button>
                      <button 
                        className={`admin-tab ${adminAction === 'manageStore' ? 'active' : ''}`}
                        onClick={() => setAdminAction('manageStore')}
                      >
                        Управление магазином
                      </button>
                    </div>

                    {adminAction === 'addUser' && (
                      <div className="admin-section">
                        <h3>Добавить нового сотрудника</h3>
                        <div className="input-container glass-weak">
                          <div className="input-group">
                            <label>Имя</label>
                            <input
                              className="modal-input"
                              type="text"
                              placeholder="Введите имя"
                              value={newEmployee.firstName}
                              onChange={(e) => setNewEmployee({ ...newEmployee, firstName: e.target.value })}
                            />
                          </div>
                          <div className="input-group">
                            <label>Фамилия</label>
                            <input
                              className="modal-input"
                              type="text"
                              placeholder="Введите фамилию"
                              value={newEmployee.lastName}
                              onChange={(e) => setNewEmployee({ ...newEmployee, lastName: e.target.value })}
                            />
                          </div>
                          <div className="input-group">
                            <label>Должность</label>
                            <input
                              className="modal-input"
                              type="text"
                              placeholder="Введите должность"
                              value={newEmployee.position}
                              onChange={(e) => setNewEmployee({ ...newEmployee, position: e.target.value })}
                            />
                          </div>
                          <div className="input-group">
                            <label>Телефон</label>
                            <input
                              className="modal-input"
                              type="tel"
                              placeholder="+7 XXX XXX XX XX"
                              value={newEmployee.phone}
                              onChange={(e) => setNewEmployee({ ...newEmployee, phone: e.target.value })}
                            />
                          </div>
                          <div className="input-group">
                            <label>PIN-код (4 цифры)</label>
                            <input
                              className="modal-input"
                              type="password"
                              placeholder="XXXX"
                              value={newEmployee.pin}
                              onChange={(e) => setNewEmployee({ ...newEmployee, pin: e.target.value })}
                              maxLength="4"
                            />
                          </div>
                          <div className="input-group">
                            <label className="checkbox-label">
                              <input
                                type="checkbox"
                                checked={newEmployee.isAdmin}
                                onChange={(e) => setNewEmployee({ ...newEmployee, isAdmin: e.target.checked })}
                              />
                              Администратор
                            </label>
                          </div>
                          <div className="form-actions">
                            <button className="btn-secondary" onClick={() => setNewEmployee({ firstName: '', lastName: '', position: '', phone: '', pin: '', isAdmin: false })}>
                              Очистить
                            </button>
                            <motion.button
                              className="btn-primary black"
                              onClick={async () => {
                                if (!newEmployee.firstName.trim() || !newEmployee.lastName.trim() || 
                                    !newEmployee.position.trim() || !newEmployee.phone.trim() || !newEmployee.pin.trim())
                                  return showNotificationMessage('Заполните все поля', 'error');
                                
                                if (!/^\d{4}$/.test(newEmployee.pin)) 
                                  return showNotificationMessage('PIN-код должен состоять из 4 цифр', 'error');

                                const employee = {
                                  first_name: newEmployee.firstName.trim(),
                                  last_name: newEmployee.lastName.trim(),
                                  position: newEmployee.position.trim(),
                                  phone: newEmployee.phone.trim(),
                                  pin: newEmployee.pin.trim(),
                                  points: 0,
                                  rating: 0,
                                  is_admin: newEmployee.isAdmin,
                                  join_date: new Date().toLocaleDateString('ru-RU')
                                };
                                try {
                                  await addEmployeeToServer(employee);
                                  setNewEmployee({ firstName: '', lastName: '', position: '', phone: '', pin: '', isAdmin: false });
                                  showNotificationMessage('Сотрудник добавлен', 'success');
                                } catch {
                                  showNotificationMessage('Ошибка добавления', 'error');
                                }
                              }}
                              {...tap}
                            >
                              Добавить сотрудника
                            </motion.button>
                          </div>
                        </div>
                      </div>
                    )}

                    {adminAction === 'managePoints' && (
                      <div className="admin-section">
                        <h3>Ручное начисление баллов</h3>
                        <div className="input-container glass-weak">
                          <div className="input-group">
                            <label>Сотрудник</label>
                            <select
                              className="modal-input"
                              value={manualPoints.employeeId}
                              onChange={(e) => setManualPoints({...manualPoints, employeeId: e.target.value})}
                            >
                              <option value="">Выберите сотрудника</option>
                              {employees.map(employee => (
                                <option key={employee.id} value={employee.id}>
                                  {employee.first_name} {employee.last_name} ({employee.position}) - {employee.points || 0} баллов
                                </option>
                              ))}
                            </select>
                          </div>
                          <div className="input-group">
                            <label>Количество баллов</label>
                            <input
                              className="modal-input"
                              type="number"
                              placeholder="Введите количество баллов"
                              value={manualPoints.points}
                              onChange={(e) => setManualPoints({...manualPoints, points: e.target.value})}
                            />
                          </div>
                          <div className="form-actions">
                            <button className="btn-primary black" onClick={handleManualPoints}>
                              Начислить баллы
                            </button>
                          </div>
                        </div>
                      </div>
                    )}

                    {adminAction === 'manageChecklists' && (
                      <div className="admin-section">
                        <h3>Управление чек-листами</h3>
                        
                        {/* Добавляем кнопку сброса */}
                        <div className="reset-checklist-section glass-weak">
                          <h4>Сброс чек-листов</h4>
                          <p className="reset-description">
                            Эта кнопка сбросит ВСЕ чек-листы (убрать все галочки выполнения). 
                            Используйте осторожно!
                          </p>
                          <motion.button
                            className="btn-secondary danger"
                            onClick={resetAllChecklistsAdmin}
                            {...tap}
                          >
                            🔄 Сбросить все чек-листы
                          </motion.button>
                        </div>

                        <div className="checklists-management">
                          {[
                            { type: 'openingWeekday', name: 'Открытие будни' },
                            { type: 'closingWeekday', name: 'Закрытие будни' },
                            { type: 'openingWeekend', name: 'Открытие выходные' },
                            { type: 'closingWeekend', name: 'Закрытие выходные' }
                          ].map(checklist => (
                            <div key={checklist.type} className="checklist-management-item glass-weak">
                              <div className="checklist-info">
                                <h4>{checklist.name}</h4>
                                <span className="checklist-count">
                                  {getCurrentChecklist.call({ activeTab: checklist.type }).length} пунктов
                                </span>
                              </div>
                              <button
                                className="btn-secondary danger"
                                onClick={() => handleDeleteChecklist(checklist.type)}
                              >
                                Удалить чек-лист
                              </button>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}

                    {adminAction === 'manageStore' && (
                      <div className="admin-section">
                        <h3>Управление магазином</h3>
                        
                        <div className="input-container glass-weak">
                          <h4>{editingStoreItem ? 'Редактировать товар' : 'Добавить новый товар'}</h4>
                          <div className="input-group">
                            <label>Название товара</label>
                            <input
                              className="modal-input"
                              type="text"
                              placeholder="Введите название"
                              value={editingStoreItem ? editingStoreItem.name : newStoreItem.name}
                              onChange={(e) => editingStoreItem 
                                ? setEditingStoreItem({...editingStoreItem, name: e.target.value})
                                : setNewStoreItem({...newStoreItem, name: e.target.value})
                              }
                            />
                          </div>
                          <div className="input-group">
                            <label>Описание</label>
                            <textarea
                              className="modal-input"
                              placeholder="Введите описание"
                              rows="3"
                              value={editingStoreItem ? editingStoreItem.description : newStoreItem.description}
                              onChange={(e) => editingStoreItem 
                                ? setEditingStoreItem({...editingStoreItem, description: e.target.value})
                                : setNewStoreItem({...newStoreItem, description: e.target.value})
                              }
                            />
                          </div>
                          <div className="input-group">
                            <label>Цена (баллы)</label>
                            <input
                              className="modal-input"
                              type="number"
                              placeholder="Введите цену"
                              value={editingStoreItem ? editingStoreItem.price : newStoreItem.price}
                              onChange={(e) => editingStoreItem 
                                ? setEditingStoreItem({...editingStoreItem, price: e.target.value})
                                : setNewStoreItem({...newStoreItem, price: e.target.value})
                              }
                            />
                          </div>
                          <div className="input-group">
                            <label>URL изображения</label>
                            <input
                              className="modal-input"
                              type="url"
                              placeholder="https://example.com/image.jpg"
                              value={editingStoreItem ? editingStoreItem.image_url : newStoreItem.image_url}
                              onChange={(e) => editingStoreItem 
                                ? setEditingStoreItem({...editingStoreItem, image_url: e.target.value})
                                : setNewStoreItem({...newStoreItem, image_url: e.target.value})
                              }
                            />
                            <small className="input-hint">
                              Оставьте пустым, чтобы использовать эмодзи
                            </small>
                          </div>
                          <div className="input-group">
                            <label>Эмодзи (если нет URL)</label>
                            <input
                              className="modal-input"
                              type="text"
                              placeholder="🍕"
                              maxLength="2"
                              value={editingStoreItem ? editingStoreItem.image : newStoreItem.image}
                              onChange={(e) => editingStoreItem 
                                ? setEditingStoreItem({...editingStoreItem, image: e.target.value})
                                : setNewStoreItem({...newStoreItem, image: e.target.value})
                              }
                            />
                          </div>
                          <div className="input-group">
                            <label>Категория</label>
                            <select
                              className="modal-input"
                              value={editingStoreItem ? editingStoreItem.category : newStoreItem.category}
                              onChange={(e) => editingStoreItem 
                                ? setEditingStoreItem({...editingStoreItem, category: e.target.value})
                                : setNewStoreItem({...newStoreItem, category: e.target.value})
                              }
                            >
                              <option value="Напитки">Напитки</option>
                              <option value="Еда">Еда</option>
                              <option value="Услуги">Услуги</option>
                              <option value="Сувениры">Сувениры</option>
                            </select>
                          </div>
                          <div className="form-actions">
                            {editingStoreItem && (
                              <button 
                                className="btn-secondary" 
                                onClick={() => setEditingStoreItem(null)}
                              >
                                Отмена
                              </button>
                            )}
                            <motion.button
                              className="btn-primary black"
                              onClick={editingStoreItem ? handleEditStoreItem : handleAddStoreItem}
                              {...tap}
                            >
                              {editingStoreItem ? 'Сохранить изменения' : 'Добавить товар'}
                            </motion.button>
                          </div>
                        </div>

                        {(newStoreItem.name || editingStoreItem) && (
                          <div className="product-preview glass-weak">
                            <h4>Предпросмотр:</h4>
                            <div className="preview-product-card">
                              <div className="preview-product-image">
                                {(editingStoreItem?.image_url || newStoreItem.image_url) ? (
                                  <img 
                                    src={editingStoreItem?.image_url || newStoreItem.image_url} 
                                    alt="Предпросмотр"
                                    className="preview-image"
                                  />
                                ) : (
                                  <div className="preview-emoji">
                                    {editingStoreItem?.image || newStoreItem.image}
                                  </div>
                                )}
                              </div>
                              <div className="preview-product-info">
                                <h5>{editingStoreItem?.name || newStoreItem.name}</h5>
                                <p>{editingStoreItem?.description || newStoreItem.description}</p>
                                <div className="preview-price">
                                  {editingStoreItem?.price || newStoreItem.price} баллов
                                </div>
                              </div>
                            </div>
                          </div>
                        )}

                        <div className="store-management-list">
                          <h4>Товары в магазине</h4>
                          {storeItems.length === 0 ? (
                            <div className="empty-state">
                              <div className="empty-icon">🛒</div>
                              <p>Товаров пока нет</p>
                            </div>
                          ) : (
                            <div className="store-items-admin">
                              {storeItems.map(item => (
                                <motion.div
                                  key={item.id}
                                  className="store-item-admin glass-weak"
                                  whileHover={{ scale: 1.02 }}
                                >
                                  <div className="store-item-admin-content">
                                    <div className="store-item-admin-image">
                                      {item.image_url ? (
                                        <img 
                                          src={item.image_url} 
                                          alt={item.name}
                                          className="store-item-image-url"
                                        />
                                      ) : (
                                        <div className="store-item-emoji">
                                          {item.image}
                                        </div>
                                      )}
                                    </div>
                                    <div className="store-item-admin-info">
                                      <h5>{item.name}</h5>
                                      <p>{item.description}</p>
                                      <div className="store-item-admin-meta">
                                        <span className="store-item-price">{item.price} баллов</span>
                                        <span className="store-item-category">{item.category}</span>
                                        {item.image_url && (
                                          <span className="store-item-has-image">🖼️ URL</span>
                                        )}
                                      </div>
                                    </div>
                                  </div>
                                  <div className="store-item-admin-actions">
                                    <motion.button
                                      className="btn-secondary"
                                      onClick={() => setEditingStoreItem(item)}
                                      {...tap}
                                    >
                                      Редактировать
                                    </motion.button>
                                    <motion.button
                                      className="btn-secondary danger"
                                      onClick={() => handleDeleteStoreItem(item.id)}
                                      {...tap}
                                    >
                                      Удалить
                                    </motion.button>
                                  </div>
                                </motion.div>
                              ))}
                            </div>
                          )}
                        </div>
                      </div>
                    )}
                  </div>
                ) : (
                  <div className="profile-content">
                    <div className="profile-header">
                      <div className="avatar-upload">
                        <div className="profile-avatar-large">
                          {currentEmployee.avatar_data ? (
                            <img src={currentEmployee.avatar_data} alt="Аватар" className="avatar-image" />
                          ) : currentEmployee.avatar_url ? (
                            <img src={currentEmployee.avatar_url} alt="Аватар" className="avatar-image" />
                          ) : (
                            <div className="avatar-placeholder">
                              {currentEmployee.first_name?.[0]}{currentEmployee.last_name?.[0]}
                            </div>
                          )}
                        </div>
                        <label className="avatar-edit" title="Изменить аватар">
                          <input
                            type="file"
                            accept="image/*"
                            ref={avatarInputRef}
                          />
                          📷
                        </label>
                      </div>
                      <div className="profile-info">
                        <h3>{currentEmployee.first_name} {currentEmployee.last_name}</h3>
                        <p className="profile-position">{currentEmployee.position}</p>
                        {currentEmployee.is_admin && <span className="admin-badge">Администратор</span>}
                      </div>
                    </div>

                    <div className="profile-stats">
                      <div className="stat-item">
                        <span className="stat-icon">🏆</span>
                        <span className="stat-value">{currentEmployee.points || 0}</span>
                        <span className="stat-label">Баллы</span>
                      </div>
                      <div className="stat-item">
                        <span className="stat-icon">⭐</span>
                        <span className="stat-value">{currentEmployee.rating || 0}</span>
                        <span className="stat-label">Рейтинг</span>
                      </div>
                      <div className="stat-item">
                        <span className="stat-icon">📊</span>
                        <span className="stat-value">{history.filter(h => h.employee_id === currentEmployee.id).length}</span>
                        <span className="stat-label">Выполнено</span>
                      </div>
                    </div>

                    {editingProfile ? (
                      <div className="profile-edit-form">
                        <div className="input-group">
                          <label>Имя</label>
                          <input
                            type="text"
                            value={profileData.first_name || ''}
                            onChange={(e) => setProfileData({...profileData, first_name: e.target.value})}
                            className="modal-input"
                          />
                        </div>
                        <div className="input-group">
                          <label>Фамилия</label>
                          <input
                            type="text"
                            value={profileData.last_name || ''}
                            onChange={(e) => setProfileData({...profileData, last_name: e.target.value})}
                            className="modal-input"
                          />
                        </div>
                        <div className="input-group">
                          <label>Телефон</label>
                          <input
                            type="tel"
                            value={profileData.phone || ''}
                            onChange={(e) => setProfileData({...profileData, phone: e.target.value})}
                            className="modal-input"
                          />
                        </div>
                        <div className="form-actions">
                          <button className="btn-secondary" onClick={() => setEditingProfile(false)}>Отмена</button>
                          <button className="btn-primary black" onClick={handleSaveProfile}>Сохранить</button>
                        </div>
                      </div>
                    ) : (
                      <div className="profile-actions">
                        <motion.button
                          className="btn-primary black"
                          onClick={() => setEditingProfile(true)}
                          {...tap}
                        >
                          Редактировать профиль
                        </motion.button>
                        {currentEmployee.is_admin && (
                          <motion.button
                            className="btn-primary black"
                            onClick={() => setShowAdminPanel(true)}
                            {...tap}
                          >
                            Админ-панель
                          </motion.button>
                        )}
                        <button className="btn-secondary logout-profile-btn" onClick={handleLogout}>
                          Выйти из системы
                        </button>
                      </div>
                    )}
                  </div>
                )}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {showNotification && (
          <motion.div className={`notification ${notificationType} glass-strong`} variants={fade} initial="hidden" animate="visible" exit="exit">
            <div className="notification-content">
              <div className="notification-message">
                {notificationMessage.split('\n').map((line, i) => <p key={i}>{line}</p>)}
              </div>
              <button className="notification-close" onClick={() => setShowNotification(false)}>✕</button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default App;