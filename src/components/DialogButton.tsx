import React, { useState } from "react";
import {
  Box,
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Typography,
} from "@mui/material";
import { ApiHotels, ApiRate, EnrichedApiHotel } from "../types/booking-api";
import HotelCard from "./HotelCard/HotelCard";
import HotelDetail from "./HotelDetail/HotelDetail";
import { loadStripe } from "@stripe/stripe-js";
import { Elements } from "@stripe/react-stripe-js";
import { PaymentForm } from "./PaymentForm";

interface DialogButtonProps {
  buttonText: string;
  data: ApiHotels;
  destination: any;
}

interface DetailedButtonProps {
  photoUrl: string;
  handleClickOpen: () => void;
  buttonText: string;
}

const stripePromise = loadStripe("pk_test_51RC4mTPDymDKK6bLOjS3spo1GiheDQG89zvT6iHuhvQ8C7volp4zqQJboy0epiJm64VNCF5A5j84Y5RM2JelrshF006CqpmwGq");

const DialogButton: React.FC<DialogButtonProps> = ({
  buttonText,
  data,
  destination,
}) => {
  const [open, setOpen] = useState(false);
  const [selectedHotel, setSelectedHotel] = useState<EnrichedApiHotel>();
  const [clientSecret, setClientSecret] = useState<string>("");
  const [paymentIntentId, setPaymentIntentId] = useState<string>("");

  const handleClickOpen = () => {
    setOpen(true);
  };

  const handleClose = () => {
    setOpen(false);
  };

  const handleBook = async (rate: ApiRate) => {
    try {
      const response = await fetch("http://localhost:3000/api/booking/book", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ rate: rate }),
        credentials: "include",
      });
      const { clientSecret, id } = await response.json();
      setClientSecret(clientSecret);
      setPaymentIntentId(id);
      console.log(response);
    } catch (error) {
      console.error("Error creating payment intent:", error);
    }
  };

  console.log(destination);
  return (
    <div>
      <DetailedButton 
        buttonText={buttonText} 
        handleClickOpen={handleClickOpen} 
        photoUrl={data?.hotels[0]?.images[0]?.path}
      />
      <Dialog
        open={open}
        onClose={handleClose}
        aria-labelledby="alert-dialog-title"
        aria-describedby="alert-dialog-description"
        maxWidth="lg"
        fullWidth
      >
        <DialogTitle id="alert-dialog-title">{destination}</DialogTitle>
        <DialogContent sx={{ maxHeight: "80vh", overflowY: "auto" }}>
          {selectedHotel && clientSecret ? (
            // Payment form using Stripe Elements
            <Elements stripe={stripePromise} options={{clientSecret, appearance: {theme: 'flat'}}}>
              <PaymentForm 
                onBack={() => {
                  setSelectedHotel(undefined);
                  setClientSecret('');
                }}
                onSuccess={() => {
                  // Handle successful payment
                  handleClose();
                  // Show confirmation message
                }}
              />
            </Elements>
          ) : selectedHotel ? (
            <HotelDetail 
              hotel={selectedHotel} 
              onBack={() => setSelectedHotel(undefined)} 
              onBook={handleBook}
            />
          ) : (
            <Box
              sx={{
                display: "flex",
                flexWrap: "wrap",
                gap: 2,
                justifyContent: "space-between",
              }}
            >
              {data?.hotels?.map((hotel, index) => (
                <HotelCard
                  key={hotel.name + index}
                  name={hotel.name}
                  image={hotel?.images[0]?.path}
                  categoryCode={hotel.categoryCode}
                  minRate={hotel.minRate}
                  amenities={[]}
                  currency={hotel.currency}
                  onClick={() => setSelectedHotel(hotel)}
                />
              ))}
            </Box>
          )}
        </DialogContent>
        <DialogActions>
          <Button onClick={handleClose}>Close</Button>
        </DialogActions>
      </Dialog>
    </div>
  );
};

const DetailedButton: React.FC<DetailedButtonProps> = ({
  photoUrl,
  handleClickOpen,
  buttonText,
}) => {
  return (
    <Button
      variant="outlined"
      onClick={handleClickOpen}
      sx={{
        display: "flex",
        alignItems: "center",
        justifyContent: "flex-start",
        padding: 1.5,
        textTransform: "none",
        minWidth: "200px",
        borderColor: (theme) => theme.palette.divider
      }}
    >
      {/* Photo Section */}
      <Box
        component="img"
        src={`https://photos.hotelbeds.com/giata/medium/${photoUrl}`}
        alt="Button visual"
        sx={{
          width: 80,
          height: 80,
          borderRadius: "50%",
          objectFit: "cover",
          marginRight: 1.5,
        }}
      />

      {/* Details Section */}
      <Box sx={{ textAlign: "left" }}>
        <Typography
          variant="body1"
          component="div"
          sx={{ fontWeight: "medium" }}
        >
          {buttonText}
        </Typography>
        <Typography variant="caption" component="div" sx={{ opacity: 0.9 }}>
          Additional details
        </Typography>
      </Box>
    </Button>
  );
};

export default DialogButton;
