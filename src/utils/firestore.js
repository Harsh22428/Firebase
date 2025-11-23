import { 
  collection, 
  addDoc, 
  getDocs, 
  query, 
  orderBy, 
  where,
  serverTimestamp 
} from 'firebase/firestore';
import { db } from '../config/firebase';

export const saveImageToFirestore = async (imageData, userId) => {
  try {
    const docRef = await addDoc(collection(db, 'images'), {
      ...imageData,
      userId,
      uploadedAt: serverTimestamp(),
      status: 'active'
    });
    return docRef.id;
  } catch (error) {
    console.error('Error saving image to Firestore:', error);
    throw error;
  }
};

export const getAllImages = async () => {
  try {
    const q = query(
      collection(db, 'images'),
      orderBy('uploadedAt', 'desc')
    );
    const querySnapshot = await getDocs(q);
    return querySnapshot.docs.map(doc => ({
      id: doc.id,
      ...doc.data()
    }));
  } catch (error) {
    console.error('Error fetching images:', error);
    throw error;
  }
};

export const getUserImages = async (userId) => {
  try {
    const q = query(
      collection(db, 'images'),
      where('userId', '==', userId),
      orderBy('uploadedAt', 'desc')
    );
    const querySnapshot = await getDocs(q);
    return querySnapshot.docs.map(doc => ({
      id: doc.id,
      ...doc.data()
    }));
  } catch (error) {
    console.error('Error fetching user images:', error);
    throw error;
  }
};

