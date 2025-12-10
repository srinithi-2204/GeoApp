import React, {memo, useCallback} from 'react';
import {
  StyleSheet,
  View,
  Text,
  FlatList,
  TouchableOpacity,
  RefreshControl,
} from 'react-native';
import {Roadbook} from '@data/models';

export interface RoadbookListProps {
  roadbooks: Roadbook[];
  onRoadbookPress: (roadbook: Roadbook) => void;
  onRefresh?: () => void;
  isRefreshing?: boolean;
  emptyMessage?: string;
}

const formatDistance = (meters: number): string => {
  if (meters < 1000) {
    return `${Math.round(meters)} m`;
  }
  return `${(meters / 1000).toFixed(1)} km`;
};

const formatDuration = (ms: number): string => {
  const totalMinutes = Math.floor(ms / 60000);
  const hours = Math.floor(totalMinutes / 60);
  const minutes = totalMinutes % 60;

  if (hours > 0) {
    return `${hours}h ${minutes}m`;
  }
  return `${minutes}m`;
};

const formatDate = (timestamp: number): string => {
  return new Date(timestamp).toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });
};

const RoadbookItem: React.FC<{
  roadbook: Roadbook;
  onPress: (roadbook: Roadbook) => void;
}> = memo(({roadbook, onPress}) => {
  const handlePress = () => onPress(roadbook);

  return (
    <TouchableOpacity style={styles.item} onPress={handlePress}>
      <View style={styles.itemHeader}>
        <Text style={styles.itemTitle} numberOfLines={1}>
          {roadbook.name}
        </Text>
        <Text style={styles.itemDate}>{formatDate(roadbook.createdAt)}</Text>
      </View>

      <View style={styles.itemStats}>
        <View style={styles.stat}>
          <Text style={styles.statValue}>
            {formatDistance(roadbook.totalDistance)}
          </Text>
          <Text style={styles.statLabel}>Distance</Text>
        </View>
        <View style={styles.statDivider} />
        <View style={styles.stat}>
          <Text style={styles.statValue}>
            {formatDuration(roadbook.totalDuration)}
          </Text>
          <Text style={styles.statLabel}>Duration</Text>
        </View>
        <View style={styles.statDivider} />
        <View style={styles.stat}>
          <Text style={styles.statValue}>{roadbook.summary.totalDays}</Text>
          <Text style={styles.statLabel}>Days</Text>
        </View>
      </View>

      <View style={styles.itemFooter}>
        <Text style={styles.waypointText}>
          {roadbook.summary.waypointsVisited}/{roadbook.summary.waypointsTotal}{' '}
          waypoints visited
        </Text>
        {roadbook.exportedFormats.length > 0 && (
          <View style={styles.exportBadges}>
            {roadbook.exportedFormats.map(format => (
              <View key={format} style={styles.exportBadge}>
                <Text style={styles.exportBadgeText}>
                  {format.toUpperCase()}
                </Text>
              </View>
            ))}
          </View>
        )}
      </View>
    </TouchableOpacity>
  );
});

RoadbookItem.displayName = 'RoadbookItem';

export const RoadbookList: React.FC<RoadbookListProps> = memo(
  ({
    roadbooks,
    onRoadbookPress,
    onRefresh,
    isRefreshing = false,
    emptyMessage = 'No roadbooks yet',
  }) => {
    const renderItem = useCallback(
      ({item}: {item: Roadbook}) => (
        <RoadbookItem roadbook={item} onPress={onRoadbookPress} />
      ),
      [onRoadbookPress],
    );

    const renderEmpty = () => (
      <View style={styles.emptyContainer}>
        <Text style={styles.emptyText}>{emptyMessage}</Text>
        <Text style={styles.emptySubtext}>
          Complete a ride to create your first roadbook
        </Text>
      </View>
    );

    return (
      <FlatList
        data={roadbooks}
        renderItem={renderItem}
        keyExtractor={item => item.id}
        contentContainerStyle={styles.list}
        ListEmptyComponent={renderEmpty}
        refreshControl={
          onRefresh ? (
            <RefreshControl refreshing={isRefreshing} onRefresh={onRefresh} />
          ) : undefined
        }
        showsVerticalScrollIndicator={false}
      />
    );
  },
);

RoadbookList.displayName = 'RoadbookList';

const styles = StyleSheet.create({
  list: {
    padding: 16,
    flexGrow: 1,
  },
  item: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    shadowColor: '#000',
    shadowOffset: {width: 0, height: 2},
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  itemHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  itemTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#333',
    flex: 1,
    marginRight: 8,
  },
  itemDate: {
    fontSize: 12,
    color: '#666',
  },
  itemStats: {
    flexDirection: 'row',
    marginBottom: 12,
  },
  stat: {
    flex: 1,
    alignItems: 'center',
  },
  statValue: {
    fontSize: 16,
    fontWeight: '600',
    color: '#4CAF50',
  },
  statLabel: {
    fontSize: 11,
    color: '#666',
    marginTop: 2,
  },
  statDivider: {
    width: 1,
    backgroundColor: '#E0E0E0',
    marginVertical: 4,
  },
  itemFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  waypointText: {
    fontSize: 12,
    color: '#666',
  },
  exportBadges: {
    flexDirection: 'row',
    gap: 4,
  },
  exportBadge: {
    backgroundColor: '#E3F2FD',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
  },
  exportBadgeText: {
    fontSize: 10,
    fontWeight: '600',
    color: '#1976D2',
  },
  emptyContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 60,
  },
  emptyText: {
    fontSize: 18,
    fontWeight: '600',
    color: '#333',
  },
  emptySubtext: {
    fontSize: 14,
    color: '#666',
    marginTop: 8,
  },
});

export default RoadbookList;
