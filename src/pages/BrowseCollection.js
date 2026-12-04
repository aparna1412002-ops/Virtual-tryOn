// import React from 'react';

// const books = [
//   {
//     id: 1,
//     title: 'Atomic Habits',
//     author: 'James Clear',
//     image: 'https://images-na.ssl-images-amazon.com/images/I/91bYsX41DVL.jpg',
//   },
//   {
//     id: 2,
//     title: 'The Alchemist',
//     author: 'Paulo Coelho',
//     image: 'https://images-na.ssl-images-amazon.com/images/I/71aFt4+OTOL.jpg',
//   },
//   {
//     id: 3,
//     title: 'Rich Dad Poor Dad',
//     author: 'Robert Kiyosaki',
//     image: 'https://images-na.ssl-images-amazon.com/images/I/81bsw6fnUiL.jpg',
//   },
//   {
//     id: 4,
//     title: 'Ikigai',
//     author: 'Héctor García',
//     image: 'https://images-na.ssl-images-amazon.com/images/I/81s6DUyQCZL.jpg',
//   },
// ];

// function BrowseCollection() {
//   const handleBackClick = () => {
//     window.history.back();
//   };

//   const handleImageError = (e) => {
//     e.target.src = 'data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMTgwIiBoZWlnaHQ9IjI1MCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj4KPHJlY3Qgd2lkdGg9IjEwMCUiIGhlaWdodD0iMTAwJSIgZmlsbD0iI2RkZCIvPgo8dGV4dCB4PSI1MCUiIHk9IjUwJSIgZm9udC1mYW1pbHk9IkFyaWFsIiBmb250LXNpemU9IjEyIiBmaWxsPSIjOTk5IiB0ZXh0LWFuY2hvcj0ibWlkZGxlIiBkeT0iLjNlbSI+Tm8gSW1hZ2U8L3RleHQ+Cjwvc3ZnPg==';
//   };

//   return (
//     <div className="min-h-screen bg-gray-50 text-center py-10 px-10">
//       <h2 className="text-4xl mb-8 text-gray-800 font-semibold">Browse Collection</h2>
      
//       <div className="flex flex-wrap justify-center gap-6 mb-10">
//         {books.map((book) => (
//           <div 
//             key={book.id}
//             className="bg-white p-5 w-44 rounded-lg shadow-md hover:-translate-y-1 transition-transform duration-200 cursor-pointer"
//           >
//             <img 
//               src={book.image} 
//               alt={book.title}
//               onError={handleImageError}
//               className="w-full h-64 object-cover rounded"
//             />
//             <h3 className="text-lg mt-3 text-gray-900 font-medium">{book.title}</h3>
//             <p className="text-sm text-gray-600 mt-1">By {book.author}</p>
//           </div>
//         ))}
//       </div>
      
//       <button
//         onClick={handleBackClick}
//         className="inline-block font-bold text-blue-600 hover:text-blue-800 transition-colors duration-300 text-base cursor-pointer bg-transparent border-none"
//       >
//         ← Back to Home
//       </button>
//     </div>
//   );
// }

// export default BrowseCollection;


import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Heart } from 'lucide-react';

const books = [
  {
    id: 1,
    title: 'Atomic Habits',
    author: 'James Clear',
    image: 'https://images-na.ssl-images-amazon.com/images/I/91bYsX41DVL.jpg',
  },
  {
    id: 2,
    title: 'The Alchemist',
    author: 'Paulo Coelho',
    image: 'https://images-na.ssl-images-amazon.com/images/I/71aFt4+OTOL.jpg',
  },
  {
    id: 3,
    title: 'Rich Dad Poor Dad',
    author: 'Robert Kiyosaki',
    image: 'https://images-na.ssl-images-amazon.com/images/I/81bsw6fnUiL.jpg',
  },
  {
    id: 4,
    title: 'Ikigai',
    author: 'Héctor García',
    image: 'https://images-na.ssl-images-amazon.com/images/I/81s6DUyQCZL.jpg',
  },
];

function BrowseCollection() {
  const navigate = useNavigate();
  const [favorites, setFavorites] = useState([]);

  const handleBackClick = () => {
    window.history.back();
  };

  const toggleFavorite = (bookId) => {
    setFavorites(prev => 
      prev.includes(bookId) 
        ? prev.filter(id => id !== bookId)
        : [...prev, bookId]
    );
  };

  const handleTryOn = (book) => {
    navigate('/vtryon', {
      state: {
        clothingImage: book.image,
        productName: book.title,
        productCategory: 'Books'
      }
    });
  };

  const handleImageError = (e) => {
    e.target.src = 'data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMTgwIiBoZWlnaHQ9IjI1MCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj4KPHJlY3Qgd2lkdGg9IjEwMCUiIGhlaWdodD0iMTAwJSIgZmlsbD0iI2RkZCIvPgo8dGV4dCB4PSI1MCUiIHk9IjUwJSIgZm9udC1mYW1pbHk9IkFyaWFsIiBmb250LXNpemU9IjEyIiBmaWxsPSIjOTk5IiB0ZXh0LWFuY2hvcj0ibWlkZGxlIiBkeT0iLjNlbSI+Tm8gSW1hZ2U8L3RleHQ+Cjwvc3ZnPg==';
  };

  return (
    <div className="min-h-screen bg-gray-50 text-center py-10 px-10">
      <h2 className="text-4xl mb-8 text-gray-800 font-semibold">Browse Collection</h2>
      
      <div className="flex flex-wrap justify-center gap-6 mb-10">
        {books.map((book) => (
          <div 
            key={book.id}
            className="bg-white p-5 w-56 rounded-lg shadow-md hover:-translate-y-1 transition-transform duration-200 relative"
          >
            {/* Favorite Button */}
            <button
              onClick={(e) => {
                e.stopPropagation();
                toggleFavorite(book.id);
              }}
              className={`absolute top-3 right-3 w-8 h-8 rounded-full flex items-center justify-center transition-colors duration-200 ${
                favorites.includes(book.id)
                  ? 'bg-red-500 text-white'
                  : 'bg-white/80 text-gray-600 hover:bg-red-50 hover:text-red-500'
              } shadow-sm z-10`}
            >
              <Heart className={`w-4 h-4 ${favorites.includes(book.id) ? 'fill-current' : ''}`} />
            </button>

            {/* Product Image */}
            <div className="relative">
              <img 
                src={book.image} 
                alt={book.title}
                onError={handleImageError}
                className="w-full h-80 object-cover rounded cursor-pointer"
                onClick={() => navigate(`/product/${book.id}`)}
              />
            </div>

            {/* Product Info */}
            <div className="mt-4">
              <h3 className="text-base font-medium text-gray-900 cursor-pointer hover:text-blue-600 transition-colors" 
                  onClick={() => navigate(`/product/${book.id}`)}>
                {book.title}
              </h3>
              <p className="text-sm text-gray-600 mt-1">By {book.author}</p>
              
              {/* Try On Button */}
              <button
                onClick={() => handleTryOn(book)}
                className="w-full mt-3 bg-gradient-to-r from-blue-500 to-purple-600 text-white py-2 px-4 rounded-lg hover:from-blue-600 hover:to-purple-700 transition-all duration-200 font-medium text-sm"
              >
                Try On
              </button>
            </div>
          </div>
        ))}
      </div>
      
      <button
        onClick={handleBackClick}
        className="inline-block font-bold text-blue-600 hover:text-blue-800 transition-colors duration-300 text-base cursor-pointer bg-transparent border-none"
      >
        ← Back to Home
      </button>
    </div>
  );
}

export default BrowseCollection;