import { Box, Card, CardMedia, Grid, Typography, Dialog, IconButton } from "@mui/material";
import { useState } from "react";
import { Swiper, SwiperSlide } from "swiper/react";
import { Navigation, Thumbs } from "swiper/modules";
import "swiper/css";
import "swiper/css/navigation";
import "swiper/css/thumbs";
import CloseIcon from '@mui/icons-material/Close';
import { EnrichedApiHotel } from "../../types/booking-api";

const HotelMedia = ({ hotel }: { hotel: EnrichedApiHotel }) => {
  const [thumbsSwiper, setThumbsSwiper] = useState(null);
  const [openGallery, setOpenGallery] = useState(false);
  const [selectedImageIndex, setSelectedImageIndex] = useState(0);

  const handleOpenGallery = (index: number) => {
    setSelectedImageIndex(index);
    setOpenGallery(true);
  };

  const handleCloseGallery = () => {
    setOpenGallery(false);
  };

  return (
    <Grid container spacing={2}>
      <Grid item xs={12} md={7}>
        <Card
          sx={{
            borderRadius: 2,
            boxShadow: "0 2px 8px rgba(0,0,0,0.05)",
            overflow: "hidden",
            transition: "all 0.3s ease",
            "&:hover": {
              boxShadow: "0 4px 12px rgba(0,0,0,0.08)",
            },
          }}
        >
          {hotel.images?.length > 0 ? (
            <>
              <Swiper
                modules={[Navigation, Thumbs]}
                navigation
                thumbs={{ swiper: thumbsSwiper }}
                style={{ width: "100%", height: "400px" }}
              >
                {hotel.images.map((img, index) => (
                  <SwiperSlide key={img.path}>
                    <CardMedia
                      component="img"
                      height="400"
                      image={`https://photos.hotelbeds.com/giata/bigger/${img.path}`}
                      alt={`Featured view of ${hotel.name}`}
                      sx={{
                        objectFit: "cover",
                        width: "100%",
                        aspectRatio: "16/9",
                        cursor: "pointer",
                      }}
                      onClick={() => handleOpenGallery(index)}
                    />
                  </SwiperSlide>
                ))}
              </Swiper>

              {hotel.images?.length > 1 && (
                <Box sx={{ mt: 1.5 }}>
                  <Typography
                    variant="subtitle2"
                    sx={{ mb: 1, color: "text.secondary" }}
                  >
                    Gallery ({hotel.images.length})
    </Typography>
                  <Swiper
                    onSwiper={(swiper) => setThumbsSwiper(swiper as any)}
                    modules={[Thumbs]}
                    spaceBetween={8}
                    slidesPerView={4}
                    watchSlidesProgress
                    style={{ width: "100%", height: "80px" }}
                  >
                    {hotel.images.map((img, index) => (
                      <SwiperSlide key={img.path}>
                        <Card
                          sx={{
                            height: "100%",
                            borderRadius: 1,
                            overflow: "hidden",
                            cursor: "pointer",
                          }}
                          onClick={() => handleOpenGallery(index)}
                        >
                          <CardMedia
                            component="img"
                            image={`https://photos.hotelbeds.com/giata/bigger/${img.path}`}
                            alt={`View ${index + 1} of ${hotel.name}`}
                            sx={{
                              width: "100%",
                              height: "100%",
                              objectFit: "cover",
                            }}
                          />
                        </Card>
                      </SwiperSlide>
                    ))}
                  </Swiper>
  </Box>
              )}
            </>
          ) : (
            <PlaceholderImage height={400} hotel={hotel} />
          )}
        </Card>
      </Grid>

      <Dialog
        open={openGallery}
        onClose={handleCloseGallery}
        maxWidth="lg"
        fullWidth
        PaperProps={{
          sx: {
            backgroundColor: "transparent",
            boxShadow: "none",
          },
        }}
      >
        <Box sx={{ position: "relative", width: "100%", height: "100%" }}>
          <IconButton
            onClick={handleCloseGallery}
            sx={{
              position: "absolute",
              top: 8,
              right: 8,
              color: "white",
              backgroundColor: "rgba(0,0,0,0.5)",
              zIndex: 1,
            }}
          >
            <CloseIcon />
          </IconButton>
          <Swiper
            modules={[Navigation]}
            navigation
            initialSlide={selectedImageIndex}
            style={{ width: "100%", height: "100%" }}
          >
            {hotel.images?.map((img, index) => (
              <SwiperSlide key={img.path}>
                <Box
                  sx={{
                    display: "flex",
                    justifyContent: "center",
                    alignItems: "center",
                    width: "100%",
                    height: "100%",
                  }}
                >
                  <img
                    src={`https://photos.hotelbeds.com/giata/bigger/${img.path}`}
                    alt={`View ${index + 1} of ${hotel.name}`}
                    style={{
                      maxWidth: "100%",
                      maxHeight: "100%",
                      objectFit: "contain",
                    }}
                  />
                </Box>
              </SwiperSlide>
            ))}
          </Swiper>
        </Box>
      </Dialog>
    </Grid>
);
};

const PlaceholderImage = ({
  height,
  hotel,
}: {
  height: number;
  hotel: EnrichedApiHotel;
}) => (
  <Box
    sx={{
      height,
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
      bgcolor: "grey.50",
      border: "1px dashed",
      borderColor: "divider",
    }}
  >
    <Typography color="text.disabled">
      {hotel.name} image coming soon
    </Typography>
  </Box>
);

export default HotelMedia;
