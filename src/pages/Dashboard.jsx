import { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { getUserImages } from '../utils/firestore';
import Navbar from '../components/Navbar';
import { Link, useLocation } from 'react-router-dom';
import { collection, query, where, orderBy, onSnapshot } from 'firebase/firestore';
import { db } from '../config/firebase';

const Dashboard = () => {
  const { currentUser } = useAuth();
  const location = useLocation();
  const [images, setImages] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedImage, setSelectedImage] = useState(null);
  const [refreshing, setRefreshing] = useState(false);
  const [showSuccessMessage, setShowSuccessMessage] = useState(false);

 
  useEffect(() => {
    if (location.state?.uploadSuccess) {
      setShowSuccessMessage(true);
      setTimeout(() => setShowSuccessMessage(false), 5000);
    }
  }, [location.state]);

  const fetchImages = async () => {
    if (currentUser) {
      try {
        const userImages = await getUserImages(currentUser.uid);
        setImages(userImages);
      } catch (error) {
        console.error('Error fetching images:', error);
      } finally {
        setLoading(false);
        setRefreshing(false);
      }
    }
  };

  useEffect(() => {
    if (currentUser) {
      let unsubscribe;
      let useOrderBy = true;

      
      const setupListener = () => {
        let q;
        if (useOrderBy) {
          q = query(
            collection(db, 'images'),
            where('userId', '==', currentUser.uid),
            orderBy('uploadedAt', 'desc')
          );
        } else {
         
          q = query(
            collection(db, 'images'),
            where('userId', '==', currentUser.uid)
          );
        }

        unsubscribe = onSnapshot(
          q,
          (querySnapshot) => {
            const userImages = querySnapshot.docs.map(doc => ({
              id: doc.id,
              ...doc.data()
            }));
           
            if (!useOrderBy) {
              userImages.sort((a, b) => {
                const dateA = a.uploadedAt?.toDate?.() || new Date(0);
                const dateB = b.uploadedAt?.toDate?.() || new Date(0);
                return dateB - dateA; 
              });
            }
            
            setImages(userImages);
            setLoading(false);
            setRefreshing(false);
          },
          (error) => {
            console.error('Error listening to images:', error);
            
            if (error.code === 'failed-precondition' && useOrderBy) {
              console.warn('Firestore index not found. Using fallback query without ordering.');
              useOrderBy = false;
              setupListener(); 
            } else {
              
              fetchImages();
            }
          }
        );
      };

      setupListener();

      return () => {
        if (unsubscribe) unsubscribe();
      };
    } else {
      setLoading(false);
    }
  }, [currentUser]);

  const handleRefresh = () => {
    setRefreshing(true);
    fetchImages();
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {showSuccessMessage && (
          <div className="mb-4 p-4 bg-green-100 border border-green-400 text-green-700 rounded-lg flex items-center justify-between">
            <span>✅ Image uploaded successfully! Your image is now visible below.</span>
            <button
              onClick={() => setShowSuccessMessage(false)}
              className="text-green-700 hover:text-green-900"
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>
        )}

        <div className="mb-8 flex justify-between items-center">
          <div>
            <h1 className="text-3xl font-bold text-gray-800 mb-2">My Images</h1>
            <p className="text-gray-600">View all your uploaded images ({images.length})</p>
          </div>
          <div className="flex gap-3">
            <button
              onClick={handleRefresh}
              disabled={refreshing}
              className="px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
            >
              <svg
                className={`w-5 h-5 ${refreshing ? 'animate-spin' : ''}`}
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15"
                />
              </svg>
              {refreshing ? 'Refreshing...' : 'Refresh'}
            </button>
            <Link
              to="/upload"
              className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition flex items-center gap-2"
            >
              <svg
                className="w-5 h-5"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M12 4v16m8-8H4"
                />
              </svg>
              Upload New
            </Link>
          </div>
        </div>

        {loading ? (
          <div className="flex justify-center items-center h-64">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600"></div>
          </div>
        ) : images.length === 0 ? (
          <div className="text-center py-12 bg-white rounded-lg shadow">
            <p className="text-gray-500 text-lg">No images uploaded yet.</p>
            <a
              href="/upload"
              className="mt-4 inline-block text-indigo-600 hover:text-indigo-800 font-medium"
            >
              Upload your first image →
            </a>
          </div>
        ) : (
          <>
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
              {images.map((image) => (
                <div
                  key={image.id}
                  className="bg-white rounded-lg shadow-md overflow-hidden hover:shadow-xl transition-shadow cursor-pointer group"
                  onClick={() => setSelectedImage(image)}
                >
                  <div className="aspect-square overflow-hidden bg-gray-100 relative">
                    <img
                      src={image.url}
                      alt="Uploaded"
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                    />
                    <div className="absolute inset-0 bg-black bg-opacity-0 group-hover:bg-opacity-10 transition-opacity"></div>
                  </div>
                  <div className="p-4">
                    <p className="text-sm text-gray-500 mb-1">
                      {image.uploadedAt?.toDate
                        ? new Date(image.uploadedAt.toDate()).toLocaleDateString('en-US', {
                            year: 'numeric',
                            month: 'short',
                            day: 'numeric',
                            hour: '2-digit',
                            minute: '2-digit'
                          })
                        : 'Unknown date'}
                    </p>
                    {image.width && image.height && (
                      <p className="text-xs text-gray-400">
                        {image.width} × {image.height} px
                      </p>
                    )}
                  </div>
                </div>
              ))}
            </div>

            {/* Image Modal/Lightbox */}
            {selectedImage && (
              <div
                className="fixed inset-0 bg-black bg-opacity-75 z-50 flex items-center justify-center p-4"
                onClick={() => setSelectedImage(null)}
              >
                <div
                  className="max-w-4xl max-h-[90vh] relative"
                  onClick={(e) => e.stopPropagation()}
                >
                  <button
                    onClick={() => setSelectedImage(null)}
                    className="absolute -top-10 right-0 text-white hover:text-gray-300 transition"
                  >
                    <svg
                      className="w-8 h-8"
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M6 18L18 6M6 6l12 12"
                      />
                    </svg>
                  </button>
                  <img
                    src={selectedImage.url}
                    alt="Full size"
                    className="max-w-full max-h-[90vh] object-contain rounded-lg"
                  />
                  <div className="absolute bottom-0 left-0 right-0 bg-black bg-opacity-50 text-white p-4 rounded-b-lg">
                    <p className="text-sm">
                      Uploaded: {selectedImage.uploadedAt?.toDate
                        ? new Date(selectedImage.uploadedAt.toDate()).toLocaleString()
                        : 'Unknown date'}
                    </p>
                    {selectedImage.width && selectedImage.height && (
                      <p className="text-xs text-gray-300 mt-1">
                        Dimensions: {selectedImage.width} × {selectedImage.height} px
                        {selectedImage.format && ` • Format: ${selectedImage.format.toUpperCase()}`}
                      </p>
                    )}
                  </div>
                </div>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
};

export default Dashboard;

