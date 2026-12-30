import { 
    View,
    Text,
    StyleSheet,
    Image,
    Platform,
    Pressable
} from 'react-native';


const getTypeDetails = (type) => {
    switch (type.toLowerCase()) {
      case "caring":
        return { 
            borderColor: "#FF69B4", 
            emoji: "❤️" 
        };
        case "friendly":
        return { 
            borderColor: "#FFD700", 
            emoji: "😊" 
        };
        case "optimistic":
        return { 
            borderColor: "#00FF00", 
            emoji: "🌈" 
        };
        case "passionate":
        return { 
            borderColor: "#FF0000", 
            emoji: "🔥" 
        };
        case "generous":
        return { 
            borderColor: "#00FFFF", 
            emoji: "🎁" 
        };
        case "kind":
        return { 
            borderColor: "#FF4500", 
            emoji: "🤗" 
        };
        case "hopeful":
        return { 
            borderColor: "#0000FF", 
            emoji: "🌟" 
        };
        default:
        return { 
            borderColor: "#000", 
            emoji: "❓" 
        };
    }
  };
export default function ProCard({
    name,
    image,
    type,
    likes,
    ambition,
    hobbies,
    relationship,
    hasWaved,
    canWave = true,
    onView,
    onWave
}) {
    const { borderColor, emoji } = getTypeDetails(type);

    return (
        <View style={styles.card}>
           <View style={styles.headerRow}>
            <View style={styles.nameContainer}>
              <Text style={styles.name}>{name}</Text>
            </View>
            {Number.isFinite(likes) ? (
              <View style={styles.likesPill}>
                <Text style={styles.likes}>❤️ {likes}</Text>
              </View>
            ) : null}
           </View>

           <View style={styles.imageContainer}>
             {image ? (
               <Image
                 source={image}
                 accessibilityLabel={`Portrait of ${name}`}
                 style={styles.image}
                 resizeMode="cover"
               />
             ) : (
               <View accessibilityLabel={`${name} profile placeholder`} style={styles.imagePlaceholder}>
                 <Text style={styles.initials}>{name.slice(0, 1).toUpperCase()}</Text>
               </View>
             )}
             <View style={[styles.typeBadge, { borderColor }]}>
              <Text style={styles.typeText}>{type}</Text>
              <Text style={styles.typeEmoji}>{emoji}</Text>
             </View>
           </View>

           <View style={styles.details}>
              <View style={styles.detailRow}>
                <Text style={styles.detailLabel}>Ambition</Text>
                <Text style={styles.detailText}>{ambition.join(", ")}</Text>
              </View>
              <View style={styles.divider} />
              <View style={styles.detailRow}>
                <Text style={styles.detailLabel}>Hobbies</Text>
                <Text style={styles.detailText}>{hobbies.join(", ")}</Text>
              </View>
              {relationship && (
                <View style={styles.actions}>
                  <Pressable
                    style={styles.viewButton}
                    onPress={onView}
                    accessibilityRole="button"
                    accessibilityLabel={`View ${name}'s profile`}
                  >
                    <Text style={styles.viewButtonText}>View profile</Text>
                  </Pressable>
                  {canWave ? (
                    <Pressable
                      style={[styles.waveButton, hasWaved && styles.wavedButton]}
                      onPress={onWave}
                      accessibilityRole="button"
                      accessibilityLabel={hasWaved ? `Remove wave to ${name}` : `Wave to ${name}`}
                    >
                      <Text style={[styles.waveButtonText, hasWaved && styles.wavedButtonText]}>
                        {hasWaved ? "Wave sent" : "Wave"}
                      </Text>
                    </Pressable>
                  ) : null}
                </View>
              )}
           </View>
        </View>
    );
}

const styles = StyleSheet.create({
    card: {
      backgroundColor: "#FFFFFF",
      borderRadius: 20,
      borderWidth: 1,
      borderColor: "#E6ECF5",
      overflow: "hidden",
      ...Platform.select({
        ios: {
          shadowOffset: { width: 0, height: 8 },
          shadowColor: "#64748B",
          shadowOpacity: 0.3,
          shadowRadius: 14
        },
        android: {
          elevation: 4
        },
        web: {
          boxShadow: "0 10px 30px rgba(100, 116, 139, 0.16)"
        }
      }),
    },
    headerRow: {
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "space-between",
      paddingHorizontal: 18,
      paddingVertical: 16
    },
    nameContainer: {
      flexShrink: 1,
      paddingRight: 12
    },
    name: {
      color: "#172033",
      fontSize: 24,
      fontWeight: "800"
    },
    likesPill: {
      backgroundColor: "#FFF1F2",
      borderRadius: 999,
      paddingHorizontal: 10,
      paddingVertical: 7
    },
    likes: {
      color: "#BE123C",
      fontSize: 14,
      fontWeight: "700"
    },
    imageContainer: {
      position: "relative"
    },
    image: {
      width: "100%",
      height: 280,
      backgroundColor: "#E2E8F0"
    },
    imagePlaceholder: {
      width: "100%",
      height: 180,
      alignItems: "center",
      justifyContent: "center",
      backgroundColor: "#EAF0FA"
    },
    initials: {
      color: "#64748B",
      fontSize: 56,
      fontWeight: "800"
    },
    typeBadge: {
      position: "absolute",
      right: 12,
      bottom: 12,
      flexDirection: "row",
      alignItems: "center",
      backgroundColor: "rgba(255, 255, 255, 0.96)",
      paddingVertical: 7,
      paddingHorizontal: 12,
      borderRadius: 999,
      borderWidth: 2
    },
    typeEmoji: {
      fontSize: 20,
      marginLeft: 6
    },
    typeText: {
      color: "#172033",
      fontSize: 15,
      fontWeight: "800"
    },
    details: {
      paddingHorizontal: 18,
      paddingVertical: 16
    },
    detailRow: {
      gap: 4
    },
    detailLabel: {
      color: "#94A3B8",
      fontSize: 12,
      fontWeight: "800",
      letterSpacing: 0.8,
      textTransform: "uppercase"
    },
    detailText: {
      color: "#334155",
      fontSize: 16,
      fontWeight: "600",
      lineHeight: 23
    },
    divider: {
      height: 1,
      backgroundColor: "#EDF2F7",
      marginVertical: 12
    },
    actions: {
      flexDirection: "row",
      gap: 8,
      marginTop: 16
    },
    viewButton: {
      flex: 1,
      alignItems: "center",
      justifyContent: "center",
      minHeight: 44,
      borderRadius: 12,
      borderWidth: 1,
      borderColor: "#CBD5E1",
      backgroundColor: "#FFFFFF"
    },
    viewButtonText: {
      color: "#334155",
      fontSize: 15,
      fontWeight: "800"
    },
    waveButton: {
      flex: 1,
      alignItems: "center",
      justifyContent: "center",
      minHeight: 44,
      borderRadius: 12,
      backgroundColor: "#2563EB"
    },
    wavedButton: {
      backgroundColor: "#DCFCE7",
      borderWidth: 1,
      borderColor: "#86EFAC"
    },
    waveButtonText: {
      color: "#FFFFFF",
      fontSize: 15,
      fontWeight: "800"
    },
    wavedButtonText: {
      color: "#166534"
    }
  });
