import React, { useState, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  RefreshControl,
  TextInput,
  Modal,
  TouchableOpacity,
  StatusBar,
  Dimensions,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { BlurView } from 'expo-blur';
import { Search, X } from 'lucide-react-native';
import { useTasks } from '@/contexts/TaskContext';
import { Task } from '@/types/task';
import TaskCard from '@/components/TaskCard';
import TaskModal from '@/components/TaskModal';
import FloatingActionButton from '@/components/FloatingActionButton';
import FilterBar from '@/components/FilterBar';
import EmptyState from '@/components/EmptyState';

const { height } = Dimensions.get('window');

export default function TasksScreen() {
  const {
    tasks,
    addTask,
    updateTask,
    deleteTask,
    markComplete,
    searchTasks,
    filterTasks,
    isLoading,
    refreshTasks,
  } = useTasks();

  const [isModalVisible, setIsModalVisible] = useState(false);
  const [editingTask, setEditingTask] = useState<Task | null>(null);
  const [activeFilter, setActiveFilter] = useState('all');
  const [searchVisible, setSearchVisible] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  const getFilteredTasks = useCallback(() => {
    let filteredTasks = tasks;

    if (searchQuery) {
      filteredTasks = searchTasks(searchQuery);
    } else {
      switch (activeFilter) {
        case 'pending':
          filteredTasks = filterTasks('pending');
          break;
        case 'completed':
          filteredTasks = filterTasks('completed');
          break;
        case 'high':
          filteredTasks = filterTasks(undefined, 'high');
          break;
        default:
          filteredTasks = tasks;
      }
    }

    return filteredTasks.sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime());
  }, [tasks, activeFilter, searchQuery, searchTasks, filterTasks]);

  const handleTaskPress = (task: Task) => {
    setEditingTask(task);
    setIsModalVisible(true);
  };

  const handleAddTask = () => {
    setEditingTask(null);
    setIsModalVisible(true);
  };

  const handleSaveTask = (taskData: Omit<Task, 'id' | 'createdAt' | 'updatedAt'>) => {
    if (editingTask) {
      updateTask(editingTask.id, taskData);
    } else {
      addTask(taskData);
    }
  };

  const handleDeleteTask = (taskId: string) => {
    deleteTask(taskId);
  };

  const handleMarkComplete = (taskId: string) => {
    markComplete(taskId);
  };

  const filteredTasks = getFilteredTasks();

  const renderHeader = () => (
    <LinearGradient
      colors={['#F8E8F5', '#E5A5D1']}
      style={styles.header}
      start={{ x: 0, y: 0 }}
      end={{ x: 1, y: 1 }}
    >
      <StatusBar barStyle="dark-content" backgroundColor="transparent" translucent />
      <View style={styles.headerContent}>
        <View>
          <Text style={styles.greeting}>Good morning! 👋</Text>
          <Text style={styles.headerTitle}>TaskMate</Text>
        </View>
        <View style={styles.statsContainer}>
          <View style={styles.statItem}>
            <Text style={styles.statNumber}>{tasks.filter(t => t.status === 'pending').length}</Text>
            <Text style={styles.statLabel}>Pending</Text>
          </View>
          <View style={styles.statItem}>
            <Text style={styles.statNumber}>{tasks.filter(t => t.status === 'completed').length}</Text>
            <Text style={styles.statLabel}>Done</Text>
          </View>
        </View>
      </View>
    </LinearGradient>
  );

  const renderTask = ({ item }: { item: Task }) => (
    <TaskCard
      task={item}
      onPress={() => handleTaskPress(item)}
      onComplete={() => handleMarkComplete(item.id)}
      onDelete={() => handleDeleteTask(item.id)}
    />
  );

  return (
    <View style={styles.container}>
      {renderHeader()}
      
      <FilterBar
        activeFilter={activeFilter}
        onFilterChange={setActiveFilter}
        onSearchPress={() => setSearchVisible(true)}
      />

      {filteredTasks.length === 0 ? (
        <EmptyState
          title={searchQuery ? 'No matching tasks' : 'No tasks yet'}
          subtitle={
            searchQuery
              ? 'Try adjusting your search or filter criteria'
              : 'Tap the + button to create your first task'
          }
        />
      ) : (
        <FlatList
          data={filteredTasks}
          renderItem={renderTask}
          keyExtractor={(item) => item.id}
          contentContainerStyle={styles.tasksList}
          showsVerticalScrollIndicator={false}
          refreshControl={
            <RefreshControl
              refreshing={isLoading}
              onRefresh={refreshTasks}
              tintColor="#E5A5D1"
              colors={['#E5A5D1']}
            />
          }
        />
      )}

      <FloatingActionButton onPress={handleAddTask} />

      <TaskModal
        visible={isModalVisible}
        onClose={() => setIsModalVisible(false)}
        onSave={handleSaveTask}
        editingTask={editingTask}
      />

      {/* Search Modal */}
      <Modal visible={searchVisible} transparent animationType="fade">
        <BlurView intensity={20} style={styles.searchOverlay}>
          <View style={styles.searchContainer}>
            <View style={styles.searchInputContainer}>
              <Search size={20} color="#9CA3AF" />
              <TextInput
                style={styles.searchInput}
                placeholder="Search tasks..."
                placeholderTextColor="#9CA3AF"
                value={searchQuery}
                onChangeText={setSearchQuery}
                autoFocus
              />
              <TouchableOpacity
                onPress={() => {
                  setSearchVisible(false);
                  setSearchQuery('');
                }}
              >
                <X size={20} color="#9CA3AF" />
              </TouchableOpacity>
            </View>
          </View>
        </BlurView>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F9FAFB',
  },
  header: {
    paddingTop: StatusBar.currentHeight ? StatusBar.currentHeight + 20 : 40,
    paddingBottom: 20,
    borderBottomLeftRadius: 24,
    borderBottomRightRadius: 24,
  },
  headerContent: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
  },
  greeting: {
    fontSize: 16,
    fontFamily: 'Inter-Regular',
    color: '#6B7280',
    marginBottom: 4,
  },
  headerTitle: {
    fontSize: 28,
    fontFamily: 'Inter-Bold',
    color: '#1F2937',
  },
  statsContainer: {
    flexDirection: 'row',
  },
  statItem: {
    alignItems: 'center',
    marginLeft: 20,
  },
  statNumber: {
    fontSize: 24,
    fontFamily: 'Inter-Bold',
    color: '#1F2937',
  },
  statLabel: {
    fontSize: 12,
    fontFamily: 'Inter-Medium',
    color: '#6B7280',
  },
  tasksList: {
    paddingVertical: 16,
    paddingBottom: 100,
  },
  searchOverlay: {
    flex: 1,
    justifyContent: 'flex-start',
    paddingTop: StatusBar.currentHeight ? StatusBar.currentHeight + 60 : 80,
  },
  searchContainer: {
    paddingHorizontal: 20,
  },
  searchInputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'white',
    borderRadius: 16,
    paddingHorizontal: 16,
    paddingVertical: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 3,
  },
  searchInput: {
    flex: 1,
    fontSize: 16,
    fontFamily: 'Inter-Regular',
    color: '#1F2937',
    marginHorizontal: 12,
  },
});