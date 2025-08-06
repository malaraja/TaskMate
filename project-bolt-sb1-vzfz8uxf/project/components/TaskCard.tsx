import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Dimensions } from 'react-native';
import { Gesture, GestureDetector } from 'react-native-gesture-handler';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  runOnJS,
  withSpring,
  withTiming,
} from 'react-native-reanimated';
import { Check, Clock, CircleAlert as AlertCircle, Trash2 } from 'lucide-react-native';
import { Task } from '@/types/task';

const { width: SCREEN_WIDTH } = Dimensions.get('window');
const TRANSLATE_X_THRESHOLD = -SCREEN_WIDTH * 0.3;

interface TaskCardProps {
  task: Task;
  onPress: () => void;
  onComplete: () => void;
  onDelete: () => void;
}

export default function TaskCard({ task, onPress, onComplete, onDelete }: TaskCardProps) {
  const translateX = useSharedValue(0);
  const itemHeight = useSharedValue(80);
  const opacity = useSharedValue(1);

  const priorityColors = {
    low: '#10B981',
    medium: '#F59E0B',
    high: '#EF4444',
  };

  const priorityIcons = {
    low: Clock,
    medium: AlertCircle,
    high: AlertCircle,
  };

  const PriorityIcon = priorityIcons[task.priority];

  const panGesture = Gesture.Pan()
    .onUpdate((event) => {
      translateX.value = event.translationX;
    })
    .onEnd(() => {
      const shouldBeDismissed = translateX.value < TRANSLATE_X_THRESHOLD;
      if (shouldBeDismissed) {
        translateX.value = withTiming(-SCREEN_WIDTH);
        itemHeight.value = withTiming(0);
        opacity.value = withTiming(0, undefined, (isFinished) => {
          if (isFinished) {
            runOnJS(onDelete)();
          }
        });
      } else {
        translateX.value = withSpring(0);
      }
    });

  const rStyle = useAnimatedStyle(() => {
    return {
      transform: [{ translateX: translateX.value }],
      height: itemHeight.value,
      opacity: opacity.value,
    };
  });

  const rIconContainerStyle = useAnimatedStyle(() => {
    const opacity = withTiming(translateX.value < TRANSLATE_X_THRESHOLD ? 1 : 0);
    return { opacity };
  });

  const formatDate = (date: Date) => {
    return date.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  return (
    <View style={styles.container}>
      <Animated.View style={[styles.iconContainer, rIconContainerStyle]}>
        <Trash2 size={24} color="#EF4444" />
      </Animated.View>
      
      <GestureDetector gesture={panGesture}>
        <Animated.View style={[styles.taskCard, rStyle]}>
          <TouchableOpacity
            style={[styles.cardContent, task.status === 'completed' && styles.completed]}
            onPress={onPress}
            activeOpacity={0.7}
          >
            <View style={styles.header}>
              <View style={styles.titleContainer}>
                <Text style={[styles.title, task.status === 'completed' && styles.completedText]}>
                  {task.title}
                </Text>
                <View style={[styles.priorityBadge, { backgroundColor: priorityColors[task.priority] }]}>
                  <PriorityIcon size={12} color="white" />
                  <Text style={styles.priorityText}>{task.priority}</Text>
                </View>
              </View>
              
              <TouchableOpacity
                style={[styles.checkButton, task.status === 'completed' && styles.checkButtonCompleted]}
                onPress={onComplete}
              >
                {task.status === 'completed' && <Check size={16} color="white" />}
              </TouchableOpacity>
            </View>
            
            {task.description && (
              <Text style={[styles.description, task.status === 'completed' && styles.completedText]}>
                {task.description}
              </Text>
            )}
            
            <Text style={[styles.dueDate, task.status === 'completed' && styles.completedText]}>
              Due: {formatDate(task.dueDate)}
            </Text>
          </TouchableOpacity>
        </Animated.View>
      </GestureDetector>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    marginHorizontal: 16,
    marginVertical: 4,
  },
  iconContainer: {
    position: 'absolute',
    right: 10,
    top: 0,
    bottom: 0,
    justifyContent: 'center',
    alignItems: 'center',
    width: 50,
  },
  taskCard: {
    backgroundColor: 'white',
    borderRadius: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 3,
  },
  cardContent: {
    padding: 16,
  },
  completed: {
    opacity: 0.7,
    backgroundColor: '#F3F4F6',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 8,
  },
  titleContainer: {
    flex: 1,
    marginRight: 12,
  },
  title: {
    fontSize: 16,
    fontFamily: 'Inter-SemiBold',
    color: '#1F2937',
    marginBottom: 4,
  },
  completedText: {
    textDecorationLine: 'line-through',
    color: '#9CA3AF',
  },
  priorityBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
    alignSelf: 'flex-start',
  },
  priorityText: {
    color: 'white',
    fontSize: 10,
    fontFamily: 'Inter-Medium',
    marginLeft: 4,
    textTransform: 'uppercase',
  },
  description: {
    fontSize: 14,
    color: '#6B7280',
    fontFamily: 'Inter-Regular',
    marginBottom: 8,
    lineHeight: 20,
  },
  dueDate: {
    fontSize: 12,
    color: '#9CA3AF',
    fontFamily: 'Inter-Medium',
  },
  checkButton: {
    width: 24,
    height: 24,
    borderRadius: 12,
    borderWidth: 2,
    borderColor: '#E5A5D1',
    alignItems: 'center',
    justifyContent: 'center',
  },
  checkButtonCompleted: {
    backgroundColor: '#E5A5D1',
    borderColor: '#E5A5D1',
  },
});