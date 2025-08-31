'use client';

import { useState, useEffect } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { motion, AnimatePresence, useAnimation } from 'framer-motion';
import { Product } from '@/data/products';
import { StarIcon, ShoppingBagIcon, EyeIcon, HeartIcon } from '@heroicons/react/24/outline';
import { StarIcon as StarIconSolid, HeartIcon as HeartIconSolid } from '@heroicons/react/24/solid';

interface ProductCardProps {
  product: Product;
  index?: number;
}

export default function ProductCard({ product, index = 0 }: ProductCardProps) {
  const [isHovered, setIsHovered] = useState(false);
  const [imageLoaded, setImageLoaded] = useState(false);
  const [imageError, setImageError] = useState(false);
  const [isFavorite, setIsFavorite] = useState(false);
  const controls = useAnimation();
  
  // Get the full image URL
  const getImageUrl = (imagePath: string) => {
    // If it's an absolute URL, return as is
    if (imagePath.startsWith('http') || imagePath.startsWith('//')) {
      return imagePath;
    }
    // For local paths, ensure they're properly formatted
    return imagePath.startsWith('/') ? imagePath : `/${imagePath}`;
  };
  
  const imageUrl = getImageUrl(product.image);
  
  // Calculate average rating
  const rating = product.rating || (product.reviews.length > 0 
    ? Number((product.reviews.reduce((acc, curr) => acc + curr.rating, 0) / product.reviews.length).toFixed(1))
    : null);
    
  // Animation on mount
  useEffect(() => {
    controls.start({
      opacity: 1,
      y: 0,
      transition: {
        delay: index * 0.1,
        duration: 0.5,
        ease: 'easeOut'
      }
    });
  }, [controls, index]);

  const handleAddToCart = (e: React.MouseEvent) => {
    e.preventDefault();
    // Add to cart logic would go here
    console.log(`Added ${product.name} to cart`);
    
    // Animation feedback
    controls.start({
      scale: [1, 1.05, 1],
      transition: { duration: 0.3 }
    });
  };

  const toggleFavorite = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsFavorite(!isFavorite);
  };

  return (
    <motion.article
      initial={{ opacity: 0, y: 20 }}
      animate={controls}
      whileHover={{ y: -5 }}
      whileTap={{ scale: 0.98 }}
      transition={{ 
        type: 'spring',
        stiffness: 300,
        damping: 20
      }}
      className="group relative bg-white rounded-xl shadow-sm hover:shadow-lg overflow-hidden transition-all duration-300 h-full flex flex-col"
      onHoverStart={() => setIsHovered(true)}
      onHoverEnd={() => setIsHovered(false)}
      aria-labelledby={`product-${product.id}-title`}
      role="article"
      itemScope
      itemType="https://schema.org/Product"
    >
      {/* Image with loading state */}
      <div className="relative aspect-w-1 aspect-h-1 w-full overflow-hidden bg-gray-50">
        {/* Loading skeleton */}
        {!imageLoaded && (
          <div className="absolute inset-0 flex items-center justify-center bg-gray-100">
            <div className="w-12 h-12 border-4 border-gray-200 border-t-primary-500 rounded-full animate-spin" 
                 aria-hidden="true" />
            <span className="sr-only">Loading {product.name} image...</span>
          </div>
        )}
        
        {/* Product Image */}
        <Link href={`/products/${product.id}`} className="block h-full relative">
          {!imageError ? (
            <Image
              src={imageUrl}
              alt={`${product.name} - ${product.category}`}
              width={400}
              height={300}
              className={`w-full h-48 object-cover transition-transform duration-700 ease-in-out ${
                isHovered ? 'scale-110' : 'scale-100'
              }`}
              onLoadingComplete={() => setImageLoaded(true)}
              onError={() => {
                console.error(`Failed to load image: ${imageUrl}`);
                setImageError(true);
              }}
              priority={index < 3} // Only preload first 3 images
              quality={85}
            />
          ) : (
            <div className="w-full h-48 bg-gray-100 flex items-center justify-center">
              <span className="text-gray-400">Image not available</span>
            </div>
          )}
        </Link>
        
        {/* Sale Badge */}
        {product.isOnSale && (
          <div className="absolute top-3 left-3 bg-red-500 text-white text-xs font-bold px-2 py-1 rounded-full shadow-md">
            SALE
          </div>
        )}
        
        {/* Favorite Button */}
        <button
          onClick={toggleFavorite}
          className="absolute top-3 right-3 p-2 bg-white bg-opacity-80 rounded-full shadow-md hover:bg-opacity-100 transition-all"
          aria-label={isFavorite ? `Remove ${product.name} from favorites` : `Add ${product.name} to favorites`}
        >
          {isFavorite ? (
            <HeartIconSolid className="w-5 h-5 text-red-500" />
          ) : (
            <HeartIcon className="w-5 h-5 text-gray-600 hover:text-red-500" />
          )}
        </button>
        
        {/* Quick Actions */}
        <AnimatePresence>
          {isHovered && (
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 10 }}
              className="absolute bottom-3 left-0 right-0 flex justify-center gap-3 px-4"
            >
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                className="bg-white text-gray-800 px-4 py-2 rounded-full font-medium text-sm flex items-center shadow-md hover:shadow-lg transition-shadow"
                onClick={(e) => {
                  e.preventDefault();
                  // Quick view logic would go here
                  console.log('Quick view:', product.name);
                }}
                aria-label={`Quick view ${product.name}`}
              >
                <EyeIcon className="w-4 h-4 mr-1" />
                <span>Quick View</span>
              </motion.button>
              
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                className="bg-primary-600 text-white px-4 py-2 rounded-full font-medium text-sm flex items-center shadow-md hover:shadow-lg hover:bg-primary-700 transition-colors"
                onClick={handleAddToCart}
                aria-label={`Add ${product.name} to cart`}
              >
                <ShoppingBagIcon className="w-4 h-4 mr-1" />
                <span>Add to Cart</span>
              </motion.button>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
      
      <div className="p-4 flex-1 flex flex-col">
        {/* Category and Rating */}
        <div className="flex items-center justify-between mb-2">
          <Link 
            href={`/category/${product.category.toLowerCase()}`}
            className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-primary-50 text-primary-800 hover:bg-primary-100 transition-colors"
            onClick={(e) => e.stopPropagation()}
          >
            {product.category}
          </Link>
          
          {rating !== null && (
            <div className="flex items-center bg-gray-50 px-2 py-1 rounded-full">
              <StarIconSolid className="w-4 h-4 text-yellow-400" />
              <span className="ml-1 text-sm font-medium text-gray-700">
                {rating.toFixed(1)}
                <span className="text-gray-400 text-xs ml-1">
                  ({product.reviews.length} {product.reviews.length === 1 ? 'review' : 'reviews'})
                </span>
              </span>
            </div>
          )}
        </div>
        
        <h3 
          id={`product-${product.id}-title`}
          className="text-lg font-semibold text-gray-900 mt-2 mb-1"
          itemProp="name"
        >
          <Link 
            href={`/products/${product.id}`}
            className="hover:text-primary-600 transition-colors focus:outline-none focus:ring-2 focus:ring-primary-500 focus:ring-offset-2 rounded"
            aria-label={`View details for ${product.name}`}
          >
            <span itemProp="name">{product.name}</span>
          </Link>
        </h3>
        
        <p className="text-gray-600 text-sm mb-4 line-clamp-2 flex-1" itemProp="description">
          {product.description}
        </p>
        
        <div className="mt-auto flex items-center justify-between pt-3 border-t border-gray-100">
          <div className="flex flex-col">
            <span className="text-xs text-gray-500">Price</span>
            <div className="flex items-baseline">
              <span className="text-xl font-bold text-gray-900" itemProp="price" content={product.price.toString()}>
                ${product.price.toFixed(2)}
              </span>
              {product.originalPrice && (
                <span className="ml-2 text-sm text-gray-500 line-through">
                  ${product.originalPrice.toFixed(2)}
                </span>
              )}
              {product.isOnSale && (
                <span className="ml-2 inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-red-100 text-red-800">
                  Save ${(product.originalPrice && (product.originalPrice - product.price).toFixed(2))}
                </span>
              )}
            </div>
          </div>
          
          <motion.button
            type="button"
            className="hidden md:inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-full shadow-sm text-white bg-primary-600 hover:bg-primary-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-500 transition-colors"
            whileTap={{ scale: 0.95 }}
            onClick={handleAddToCart}
            aria-label={`Add ${product.name} to cart`}
            disabled={product.stock <= 0}
          >
            <ShoppingBagIcon className="w-4 h-4 mr-1" />
            {product.stock > 0 ? 'Add to Cart' : 'Out of Stock'}
          </motion.button>
        </div>
        
        {/* Stock status */}
        <div className="mt-2">
          {product.stock > 0 ? (
            <div className="flex items-center justify-between">
              <p className="text-sm text-green-600 flex items-center">
                <span className="w-2 h-2 bg-green-500 rounded-full mr-1.5"></span>
                {product.stock > 5 ? (
                  <span>In Stock ({product.stock} available)</span>
                ) : (
                  <span>Only {product.stock} left!</span>
                )}
              </p>
              {product.stock < 10 && (
                <div className="w-full max-w-xs bg-gray-200 rounded-full h-1.5">
                  <div 
                    className="bg-green-500 h-1.5 rounded-full" 
                    style={{ width: `${(product.stock / 10) * 100}%` }}
                  ></div>
                </div>
              )}
            </div>
          ) : (
            <p className="text-sm text-red-600">
              <span className="inline-flex items-center">
                <span className="w-2 h-2 bg-red-500 rounded-full mr-1.5"></span>
                Out of Stock
              </span>
            </p>
          )}
        </div>
      </div>
    </motion.article>
  );
}
