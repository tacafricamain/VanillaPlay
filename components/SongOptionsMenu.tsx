import React, { useRef } from 'react';
import {
    View,
    Text,
    StyleSheet,
    TouchableOpacity,
    useColorScheme,
    Modal,
    Animated,
    Dimensions,
    Image,
} from 'react-native';
import { Feather } from '@expo/vector-icons';
import { Colors } from '@/constants/Colors';
import { Spacing, BorderRadius } from '@/constants/Styles';

const { height } = Dimensions.get('window');

interface SongOptionsMenuProps {
    visible: boolean;
    onClose: () => void;
    songTitle: string;
    songArtist?: string;
    songCover?: string;
    onPlayNext: () => void;
    onSaveToPlaylist: () => void;
    onShare: () => void;
    onAddToQueue: () => void;
    onSaveToLibrary: () => void;
    onDownload: () => void;
    onGoToAlbum: () => void;
    onGoToArtist: () => void;
    onNotInterested: () => void;
}

export default function SongOptionsMenu({
    visible,
    onClose,
    songTitle,
    songArtist,
    songCover,
    onPlayNext,
    onSaveToPlaylist,
    onShare,
    onAddToQueue,
    onSaveToLibrary,
    onDownload,
    onGoToAlbum,
    onGoToArtist,
    onNotInterested,
}: SongOptionsMenuProps) {
    const colorScheme = useColorScheme();
    const colors = Colors[colorScheme ?? 'light'];
    const slideAnim = useRef(new Animated.Value(height)).current;

    React.useEffect(() => {
        if (visible) {
            Animated.spring(slideAnim, {
                toValue: 0,
                useNativeDriver: true,
                tension: 65,
                friction: 11,
            }).start();
        } else {
            Animated.timing(slideAnim, {
                toValue: height,
                duration: 250,
                useNativeDriver: true,
            }).start();
        }
    }, [visible]);

    const options = [
        { icon: 'play', label: 'Play next', onPress: onPlayNext },
        { icon: 'list', label: 'Save to playlist', onPress: onSaveToPlaylist },
        { icon: 'share-2', label: 'Share', onPress: onShare },
        { icon: 'plus-circle', label: 'Add to queue', onPress: onAddToQueue },
        { icon: 'heart', label: 'Save to library', onPress: onSaveToLibrary },
        { icon: 'download', label: 'Download', onPress: onDownload },
        { icon: 'disc', label: 'Go to album', onPress: onGoToAlbum },
        { icon: 'user', label: 'Go to artist', onPress: onGoToArtist },
        { icon: 'x-circle', label: 'Not interested', onPress: onNotInterested, danger: true },
    ];

    const handleOptionPress = (onPress: () => void) => {
        onPress();
        onClose();
    };

    return (
        <Modal
            visible={visible}
            transparent
            animationType="fade"
            onRequestClose={onClose}
        >
            <TouchableOpacity
                style={styles.overlay}
                activeOpacity={1}
                onPress={onClose}
            >
                <Animated.View
                    style={[
                        styles.container,
                        { backgroundColor: colors.card, transform: [{ translateY: slideAnim }] },
                    ]}
                >
                    <View style={styles.handle} />

                    <View style={styles.header}>
                        {songCover && (
                            <Image
                                source={{ uri: songCover.replace('w60-h60', 'w300-h300') }}
                                style={styles.coverImage}
                            />
                        )}
                        <View style={styles.songInfo}>
                            <Text style={[styles.songTitle, { color: colors.text }]} numberOfLines={2}>
                                {songTitle}
                            </Text>
                            {songArtist && (
                                <Text style={[styles.songArtist, { color: colors.textSecondary }]} numberOfLines={1}>
                                    {songArtist}
                                </Text>
                            )}
                        </View>
                    </View>

                    <View style={styles.options}>
                        {options.map((option, index) => (
                            <TouchableOpacity
                                key={index}
                                style={[styles.option, { borderBottomColor: colors.border }]}
                                onPress={() => handleOptionPress(option.onPress)}
                            >
                                <Feather
                                    name={option.icon as any}
                                    size={22}
                                    color={option.danger ? colors.error : colors.text}
                                />
                                <Text
                                    style={[
                                        styles.optionText,
                                        { color: option.danger ? colors.error : colors.text },
                                    ]}
                                >
                                    {option.label}
                                </Text>
                            </TouchableOpacity>
                        ))}
                    </View>
                </Animated.View>
            </TouchableOpacity>
        </Modal>
    );
}

const styles = StyleSheet.create({
    overlay: {
        flex: 1,
        backgroundColor: 'rgba(0, 0, 0, 0.5)',
        justifyContent: 'flex-end',
    },
    container: {
        borderTopLeftRadius: BorderRadius.xl,
        borderTopRightRadius: BorderRadius.xl,
        paddingBottom: Spacing.xl,
    },
    handle: {
        width: 40,
        height: 4,
        backgroundColor: '#888',
        borderRadius: 2,
        alignSelf: 'center',
        marginTop: Spacing.md,
        marginBottom: Spacing.lg,
    },
    header: {
        flexDirection: 'row',
        paddingHorizontal: Spacing.lg,
        marginBottom: Spacing.lg,
        alignItems: 'center',
        gap: Spacing.md,
    },
    coverImage: {
        width: 64,
        height: 64,
        borderRadius: 8,
    },
    songInfo: {
        flex: 1,
    },
    songTitle: {
        fontSize: 18,
        fontWeight: '700',
        marginBottom: 4,
    },
    songArtist: {
        fontSize: 14,
    },
    options: {
        paddingHorizontal: Spacing.lg,
    },
    option: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingVertical: Spacing.md,
        borderBottomWidth: 1,
        gap: Spacing.md,
    },
    optionText: {
        fontSize: 16,
        fontWeight: '500',
    },
});
