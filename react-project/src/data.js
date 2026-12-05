// নমুনা ডেটা (backend যোগ হলে এখানকার জায়গায় API থেকে আসবে)
export const mk = (id, title, category, price, location, time, applicants, poster, rating, urgent, date, slot, budgetType, memberSince, jobsPosted, description) =>
  ({ id, title, category, price, location, time, applicants, poster, rating, urgent, date, slot, budgetType, memberSince, jobsPosted, description });

export const JOBS = [
  mk(1, 'Car wash needed – Sedan, Saturday morning', 'Car Wash', 800, 'Dhaka, Gulshan', '2 hours ago', 5, 'Nasrin A.', 4.9, true, 'Saturday', 'Morning', 'Fixed price', 2024, 18, 'Need a full exterior and interior wash for a Toyota sedan. Vacuum, dashboard polish and tyre shine included. Water available on site.'),
  mk(2, 'Deep clean 2-bedroom apartment', 'Cleaning', 2500, 'Chittagong, Khulshi', '5 hours ago', 8, 'Imran H.', 4.8, false, 'Sunday', 'Afternoon', 'Fixed price', 2024, 11, 'Complete floor scrubbing, kitchen degreasing, and bathroom sanitization for a 2-bedroom apartment.'),
  mk(3, 'Help moving furniture to 3rd floor', 'Moving', 1800, 'Dhaka, Dhanmondi', 'Yesterday', 3, 'Farhana K.', 4.7, false, 'Monday', 'Morning', 'Fixed price', 2025, 6, 'Need two helpers to carry a bed, wardrobe, and dining table up to the 3rd floor safely.'),
  mk(4, 'Fix ceiling fan wiring', 'Repair', 600, 'Sylhet, Zindabazar', 'Yesterday', 6, 'Tanvir R.', 5.0, true, 'Saturday', 'Evening', 'Fixed price', 2023, 24, 'Ceiling fan regulator and switch wiring check and replacement required.'),
  mk(5, 'Math tutor for Class 9, 3 days/week', 'Tutoring', 5000, 'Dhaka, Uttara', '2 days ago', 12, 'Sadia M.', 4.9, false, 'Weekly', 'Evening', 'Monthly', 2024, 9, 'Looking for an experienced tutor for Class 9 General & Higher Math, 3 days a week.'),
  mk(6, 'Electrician for new AC point', 'Electrician', 1200, 'Chittagong, GEC', '3 days ago', 4, 'Rafiq U.', 4.6, false, 'Tuesday', 'Afternoon', 'Fixed price', 2024, 14, 'Install a dedicated 20A AC power socket and circuit breaker connection.'),
];

export const WORKERS = [
  { name: 'Rahim Uddin', role: 'Car Detailing Expert', rate: 700, rating: 4.9, reviews: 128 },
  { name: 'Karim Hossain', role: 'Electrician', rate: 500, rating: 4.8, reviews: 96 },
  { name: 'Sumaiya Akter', role: 'Home Cleaning', rate: 900, rating: 5.0, reviews: 74 },
  { name: 'Jahid Hasan', role: 'Moving Helper', rate: 1000, rating: 4.7, reviews: 51 },
];

export const CATEGORIES = ['Car Wash', 'Cleaning', 'Moving', 'Repair', 'Tutoring', 'Electrician'];
