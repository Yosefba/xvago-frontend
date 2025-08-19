export const categoryCodeToRating = (categoryCode: string): number => {
  switch (categoryCode) {
    case "5EST":
      return 5;
    case "4EST":
      return 4;
    case "3EST":
      return 3;
    case "2EST":
      return 2;
    case "1EST":
      return 1;
    default:
      return 0; // or handle as needed
  }
};
