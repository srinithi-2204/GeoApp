import React, {memo} from 'react';
import {StyleSheet, View, Text, FlatList, TouchableOpacity} from 'react-native';
import {Rider} from '@data/models';

export interface MembersSheetProps {
  members: Rider[];
  onMemberPress?: (rider: Rider) => void;
  onClose?: () => void;
}

const STATUS_COLORS: Record<Rider['status'], string> = {
  active: '#4CAF50',
  paused: '#FF9800',
  offline: '#9E9E9E',
  sos: '#F44336',
};

const formatSpeed = (mps: number): string => {
  return `${(mps * 3.6).toFixed(1)} km/h`;
};

const formatDistance = (meters: number): string => {
  if (meters < 1000) {
    return `${Math.round(meters)} m`;
  }
  return `${(meters / 1000).toFixed(1)} km`;
};

const MemberItem: React.FC<{
  rider: Rider;
  onPress?: (rider: Rider) => void;
}> = memo(({rider, onPress}) => {
  const initials = rider.name
    .split(' ')
    .map(n => n[0])
    .join('')
    .toUpperCase()
    .slice(0, 2);

  const handlePress = () => {
    onPress?.(rider);
  };

  return (
    <TouchableOpacity style={styles.memberItem} onPress={handlePress}>
      <View
        style={[
          styles.avatar,
          {backgroundColor: STATUS_COLORS[rider.status]},
        ]}>
        <Text style={styles.avatarText}>{initials}</Text>
      </View>
      <View style={styles.memberInfo}>
        <View style={styles.memberHeader}>
          <Text style={styles.memberName}>{rider.name}</Text>
          {rider.role === 'leader' && (
            <View style={styles.leaderBadge}>
              <Text style={styles.leaderBadgeText}>Leader</Text>
            </View>
          )}
        </View>
        <View style={styles.memberStats}>
          <Text style={styles.statText}>
            {formatDistance(rider.stats.distance)}
          </Text>
          <Text style={styles.statDot}>•</Text>
          <Text style={styles.statText}>
            {formatSpeed(rider.stats.currentSpeed)}
          </Text>
        </View>
      </View>
      <View
        style={[
          styles.statusIndicator,
          {backgroundColor: STATUS_COLORS[rider.status]},
        ]}
      />
    </TouchableOpacity>
  );
});

MemberItem.displayName = 'MemberItem';

export const MembersSheet: React.FC<MembersSheetProps> = memo(
  ({members, onMemberPress, onClose}) => {
    const activeCount = members.filter(m => m.status === 'active').length;
    const sosCount = members.filter(m => m.status === 'sos').length;

    const renderMember = ({item}: {item: Rider}) => (
      <MemberItem rider={item} onPress={onMemberPress} />
    );

    return (
      <View style={styles.container}>
        <View style={styles.header}>
          <View style={styles.handle} />
          <View style={styles.headerContent}>
            <Text style={styles.title}>Riders ({members.length})</Text>
            <View style={styles.headerStats}>
              <Text style={styles.activeText}>{activeCount} active</Text>
              {sosCount > 0 && (
                <Text style={styles.sosText}>{sosCount} SOS</Text>
              )}
            </View>
          </View>
          {onClose && (
            <TouchableOpacity style={styles.closeButton} onPress={onClose}>
              <Text style={styles.closeButtonText}>Done</Text>
            </TouchableOpacity>
          )}
        </View>

        <FlatList
          data={members}
          renderItem={renderMember}
          keyExtractor={item => item.id}
          contentContainerStyle={styles.list}
          showsVerticalScrollIndicator={false}
        />
      </View>
    );
  },
);

MembersSheet.displayName = 'MembersSheet';

const styles = StyleSheet.create({
  container: {
    backgroundColor: '#FFFFFF',
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    maxHeight: '70%',
  },
  header: {
    alignItems: 'center',
    paddingTop: 8,
    paddingHorizontal: 20,
    paddingBottom: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#F0F0F0',
  },
  handle: {
    width: 40,
    height: 4,
    backgroundColor: '#E0E0E0',
    borderRadius: 2,
    marginBottom: 12,
  },
  headerContent: {
    width: '100%',
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  title: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
  },
  headerStats: {
    flexDirection: 'row',
    gap: 12,
  },
  activeText: {
    fontSize: 14,
    color: '#4CAF50',
  },
  sosText: {
    fontSize: 14,
    color: '#F44336',
    fontWeight: 'bold',
  },
  closeButton: {
    position: 'absolute',
    right: 20,
    top: 20,
  },
  closeButtonText: {
    fontSize: 16,
    color: '#4CAF50',
    fontWeight: '600',
  },
  list: {
    padding: 16,
  },
  memberItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#F5F5F5',
  },
  avatar: {
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: 'bold',
  },
  memberInfo: {
    flex: 1,
    marginLeft: 12,
  },
  memberHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  memberName: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
  },
  leaderBadge: {
    backgroundColor: '#FFD700',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
  },
  leaderBadgeText: {
    fontSize: 10,
    fontWeight: 'bold',
    color: '#333',
  },
  memberStats: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 2,
  },
  statText: {
    fontSize: 13,
    color: '#666',
  },
  statDot: {
    fontSize: 13,
    color: '#CCC',
    marginHorizontal: 6,
  },
  statusIndicator: {
    width: 10,
    height: 10,
    borderRadius: 5,
  },
});

export default MembersSheet;
