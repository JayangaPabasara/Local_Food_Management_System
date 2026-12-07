import React, { useContext } from "react";
import { Link } from "react-router-dom";
import "./FoodItem.css";
import { StoreContext } from "../../context/StoreContext";
import { toast } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import { getImageUrl } from "../../utils/getImageUrl";

const API_URL = import.meta.env.VITE_API_URL || "http://localhost:4000";

const toastOptions = {
  position: "top-right",
  autoClose: 2000,
  hideProgressBar: false,
  closeOnClick: true,
  pauseOnHover: true,
  draggable: true,
};

const FoodItem = ({ id, name, price, description, image, unit, quantity }) => {
  const { addToCart } = useContext(StoreContext);

  const isOutOfStock = quantity === 0;

  const handleAddToCart = () => {
    if (isOutOfStock) {
      toast.error(`${name} is out of stock!`, toastOptions);
    } else {
      addToCart(id);
      toast.success(`${name} added to cart!`, toastOptions);
    }
  };

  const handleItemClick = (e) => {
    if (isOutOfStock) {
      e.preventDefault(); // Prevent navigation if out of stock
      toast.error(`${name} is out of stock!`, toastOptions);
    }
  };

  return (
    <div className="food-item">
      <Link to={`/food/${id}`} onClick={handleItemClick}>
        <div className="food-item-img-container">
          <img
            className={`food-item-image ${isOutOfStock ? "blurred" : ""}`}
            src={getImageUrl(image, API_URL)}
            alt={name}
          />
          {isOutOfStock && (
            <div className="out-of-stock-label">Out of Stock</div>
          )}
        </div>
      </Link>
      <div className="food-item-info">
        <h3 style={{ marginBottom: "10px", fontWeight: "600" }}>{name}</h3>
        <p className="food-item-desc">{description}</p>
        <div className="food-item-price-container">
          <div className="food-item-price-info">
            <p className="food-item-price">Rs.{price}.00</p>
            <p className="food-item-include">{unit}</p>
          </div>
          <button
            className={`add-to-cart-btn ${isOutOfStock ? "disabled" : ""}`}
            onClick={handleAddToCart}
          >
            Add to cart
          </button>
        </div>
      </div>
    </div>
  );
};

export default FoodItem;