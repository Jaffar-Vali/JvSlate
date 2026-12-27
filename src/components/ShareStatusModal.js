import React, { useState, useRef } from 'react';
import {
  Modal,
  View,
  Text,
  TextInput,
  TouchableOpacity,
  Platform,
  StyleSheet,
} from 'react-native';
import ViewShot from 'react-native-view-shot';
import * as Sharing from 'expo-sharing';
import StatusPosterCard from './StatusPosterCard';

export default function ShareStatusModal({
  visible,
  onClose,
  childName,
  onChangeChildName,
  screen,
  currentChar,
  currentPaths,
  sessionProgress,
  activeList,
  boardSize,
  theme,
}) {
  const [cardType, setCardType] = useState('single');
  const [isSharing, setIsSharing] = useState(false);
  const viewShotRef = useRef(null);

  const handleShareImage = async () => {
    if (isSharing) return;
    setIsSharing(true);
    try {
      if (Platform.OS === 'web') {
        alert(
          'Status Poster preview is ready! On Android/iOS, tapping Share opens WhatsApp Status directly.'
        );
        setIsSharing(false);
        return;
      }

      const uri = await viewShotRef.current.capture();
      const canShare = await Sharing.isAvailableAsync();
      if (canShare) {
        await Sharing.shareAsync(uri, {
          mimeType: 'image/png',
          dialogTitle: 'Share to WhatsApp Status',
        });
      }
    } catch (e) {
      console.log('Share failed:', e);
    } finally {
      setIsSharing(false);
    }
  };

  return (
    <Modal
      visible={visible}
      transparent
      animationType="slide"
      onRequestClose={onClose}
    >
      <View style={styles.backdrop}>
        <View style={[styles.sheet, { backgroundColor: theme.cardBg }]}>
          <View style={styles.topRow}>
            <Text style={[styles.modalTitle, { color: theme.textPrimary }]}>
              Share Progress
            </Text>
            <TouchableOpacity onPress={onClose} style={styles.closeBtn}>
              <Text style={[styles.closeText, { color: theme.textPrimary }]}>
                Close
              </Text>
            </TouchableOpacity>
          </View>

          {/* Child Name Input (Easy to switch between siblings) */}
          <TextInput
            value={childName}
            onChangeText={onChangeChildName}
            placeholder="Enter child's name"
            placeholderTextColor={theme.textSecondary}
            style={[
              styles.nameInput,
              {
                color: theme.textPrimary,
                borderColor: theme.frameColor,
                backgroundColor: theme.appBg,
              },
            ]}
          />

          {/* Card Type Toggle (Only shown in Practice modes: Lines, ABC, 123) */}
          {screen !== 'home' && (
            <View style={styles.toggleRow}>
              <TouchableOpacity
                style={[
                  styles.toggleBtn,
                  {
                    backgroundColor:
                      cardType === 'single' ? '#FF9800' : theme.btnBg,
                  },
                ]}
                onPress={() => setCardType('single')}
              >
                <Text style={styles.toggleText}>Current ({currentChar})</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={[
                  styles.toggleBtn,
                  {
                    backgroundColor:
                      cardType === 'grid' ? '#FF9800' : theme.btnBg,
                  },
                ]}
                onPress={() => setCardType('grid')}
              >
                <Text style={styles.toggleText}>
                  Full {screen.toUpperCase()} Card
                </Text>
              </TouchableOpacity>
            </View>
          )}

          {/* Capturable Status Poster */}
          <View style={styles.previewBox}>
            <ViewShot
              ref={viewShotRef}
              options={{ format: 'png', quality: 0.95 }}
              style={styles.shotWrapper}
            >
              <StatusPosterCard
                childName={childName}
                cardType={screen === 'home' ? 'single' : cardType}
                screen={screen}
                currentChar={currentChar}
                currentPaths={currentPaths}
                sessionProgress={sessionProgress}
                activeList={activeList}
                boardSize={boardSize}
                theme={theme}
              />
            </ViewShot>
          </View>

          <TouchableOpacity
            style={styles.shareActionBtn}
            onPress={handleShareImage}
            activeOpacity={0.85}
          >
            <Text style={styles.shareActionText}>
              {isSharing ? 'Preparing...' : 'Share to WhatsApp Status'}
            </Text>
          </TouchableOpacity>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.65)',
    justifyContent: 'center',
    padding: 16,
  },
  sheet: {
    borderRadius: 18,
    padding: 14,
    maxHeight: '92%',
  },
  topRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 10,
  },
  modalTitle: {
    fontSize: 17,
    fontWeight: '800',
  },
  closeBtn: {
    paddingVertical: 4,
    paddingHorizontal: 10,
  },
  closeText: {
    fontSize: 14,
    fontWeight: '700',
  },
  nameInput: {
    borderWidth: 1.5,
    borderRadius: 10,
    paddingVertical: 8,
    paddingHorizontal: 12,
    fontSize: 15,
    fontWeight: '600',
    marginBottom: 10,
  },
  toggleRow: {
    flexDirection: 'row',
    gap: 8,
    marginBottom: 10,
  },
  toggleBtn: {
    flex: 1,
    paddingVertical: 8,
    borderRadius: 10,
    alignItems: 'center',
  },
  toggleText: {
    color: '#FFFFFF',
    fontWeight: '700',
    fontSize: 13,
  },
  previewBox: {
    alignItems: 'center',
    marginBottom: 12,
  },
  shotWrapper: {
    width: '74%',
  },
  shareActionBtn: {
    backgroundColor: '#25D366',
    paddingVertical: 13,
    borderRadius: 12,
    alignItems: 'center',
  },
  shareActionText: {
    color: '#FFFFFF',
    fontWeight: '800',
    fontSize: 15,
  },
});
