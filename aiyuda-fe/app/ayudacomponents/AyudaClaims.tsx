import React, { useEffect, useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  Modal,
  TouchableOpacity,
} from "react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { Image } from "expo-image";
import { API_BASE_URL } from "src/config";

export const AyudaClaims = () => {
  const [isVerified, setIsVerified] = useState<boolean | null>(null);
  const [formattedDate, setFormattedDate] = useState<string | null>(null);
  const [claims, setClaims] = useState<any[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [modalVisible, setModalVisible] = useState(false);
  const [selectedImage, setSelectedImage] = useState<string | null>(null);

  const fetchData = async () => {
    const memberId = await AsyncStorage.getItem("ID");
    try {
      const verificationResponse = await fetch(
        `${API_BASE_URL}/members/verified-members/${memberId}`
      );
      if (!verificationResponse.ok) {
        throw new Error(`HTTP error! Status: ${verificationResponse.status}`);
      }
      const verificationData = await verificationResponse.json();
      setIsVerified(verificationData.is_verified);

      const date = new Date(verificationData.created_at);
      const formatted = date.toLocaleString("en-US", {
        month: "long",
        day: "numeric",
        hour: "numeric",
        minute: "numeric",
        hour12: true,
      });
      setFormattedDate(formatted);

      const claimsResponse = await fetch(
        `${API_BASE_URL}/members/ayuda-list/${memberId}/claims`
      );
      if (!claimsResponse.ok) {
        throw new Error(`HTTP error! Status: ${claimsResponse.status}`);
      }
      const claimsData = await claimsResponse.json();
      if (claimsData.found) {
        const formattedClaims = claimsData.data.map((claim: any) => ({
          ...claim,
          formattedClaimDate: new Date(claim.claim_date).toLocaleString(
            "en-US",
            {
              month: "long",
              day: "numeric",
              hour: "numeric",
              minute: "numeric",
              hour12: true,
            }
          ),
        }));
        setClaims(formattedClaims);
      } else {
        setClaims([]);
      }
    } catch (error) {
      console.error("Error fetching data:", error);
      setError("Failed to fetch data. Please try again later.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();

    const pollingInterval = setInterval(fetchData, 1000);

    return () => clearInterval(pollingInterval);
  }, []);

  const openModal = (imageUri: string) => {
    setSelectedImage(imageUri);
    setModalVisible(true);
  };

  const closeModal = () => {
    setModalVisible(false);
    setSelectedImage(null);
  };

  if (loading) {
    return (
      <View style={styles.container}>
        <Text>Loading...</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <View style={styles.box}>
        <Text style={styles.title}>Ayuda Verification Status</Text>
        <Text style={styles.text}>
          {isVerified
            ? `You are currently a verified beneficiary since ${formattedDate}`
            : "You are not a verified beneficiary"}
        </Text>
      </View>
      <View style={styles.box}>
        <Text style={styles.title3}>Transactions</Text>
        {claims.length > 0 ? (
          claims.map((claim, index) => (
            <View key={index} style={styles.claimItem}>
              <Text style={styles.claimText}>
                <Text style={styles.claimTextLabel}>Claim Date: </Text>{claim.formattedClaimDate}
              </Text>
              <Text style={styles.claimText}>
              <Text style={styles.claimTextLabel}>Remarks: </Text>{claim.remarks}
              </Text>
              <TouchableOpacity 
                onPress={() => openModal(claim.proof)} 
                style={styles.viewProofButton}
              >
                <Text style={styles.viewProofButtonText}>View Proof</Text>
              </TouchableOpacity>
            </View>
          ))
        ) : (
          <Text style={styles.claimText}>No claims found.</Text>
        )}
      </View>

      <Modal visible={modalVisible} transparent animationType="fade">
        <View style={styles.modalContainer}>
          <TouchableOpacity style={styles.closeButton} onPress={closeModal}>
            <Text style={styles.closeText}>Close</Text>
          </TouchableOpacity>
          {selectedImage && (
            <Image source={{ uri: selectedImage }} style={styles.fullImage} />
          )}
        </View>
      </Modal>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1, 
    padding: 20 
  },
  box: { 
    backgroundColor: "white", 
    padding: 16, 
    borderRadius: 10, 
    marginBottom: 12 
  },
  text: {
    fontSize: 15, 
    color: "#333" 
  },
  title: {
   fontSize: 20, 
   fontWeight: "bold", 
   marginBottom: 10 
  },
  title3: {
   fontSize: 15, 
   fontWeight: "500", 
   marginBottom: 10 
  },
  claimItem: {
   marginBottom: 10, 
   padding: 10, 
   backgroundColor: "#f9f9f9", 
   borderRadius: 5 
  },
  claimText: {
    fontSize: 14, 
    color: "#555",
  },
  claimTextLabel: {
    fontWeight: "bold",
  },
  viewProofButton: {
    alignSelf: 'flex-end',
    backgroundColor: 'green', 
    padding: 5,
    borderRadius: 5,
    marginTop: 5,
  },
  viewProofButtonText: {
    color: 'white',
    fontSize: 14,
    fontWeight: 'bold',
  },
  modalContainer: { 
    flex: 1, 
    justifyContent: "center", 
    alignItems: "center", 
    backgroundColor: "rgba(0,0,0,0.8)" 
  },
  closeButton: { 
    position: "absolute", 
    top: 40, 
    right: 20, 
    backgroundColor: "white", 
    padding: 10, 
    borderRadius: 5 
  },
  closeText: {
   fontSize: 16, 
   fontWeight: "bold", 
   color: "black" 
  },
  fullImage: {
   width: "90%", 
   height: "70%", 
   borderRadius: 10 
  },
});