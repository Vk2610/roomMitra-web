import { stays } from './listings';
import thali from './photos/1546833999-b9f581a1996d.webp';
import curry from './photos/1603894584373-5ac82b2ae398.webp';
import rice from './photos/1789991894901-440c1f00edb3.webp';

export const member = {
  id: 'preview-member',
  name: 'Ananya Patil',
  initials: 'AP',
  email: 'ananya@example.com',
  emailVerified: true,
};
export const roomData = stays.map((room, i) => ({
  ...room,
  photos: room.photos.map((photo, j) => ({ ...photo, id: room.id + '-' + j })),
  mapPos: {
    x: [22, 53, 77, 35, 64, 16, 84, 48, 30, 71][i],
    y: [30, 45, 19, 66, 72, 53, 52, 17, 15, 38][i],
  },
  deposit: room.price * 2,
  availableFrom: 'Immediately',
  maxOccupancy: Math.max(room.vacancy, 2),
  owner:
    i === 4
      ? member
      : {
          id: 'host-' + i,
          name: ['Pranav Joshi', 'Meera Kulkarni', 'Sagar Desai'][i % 3],
          verified: room.verified,
        },
  ownerBadge: room.verified ? 'Owner' : 'Tenant',
  pricingMode: 'PER_HEAD',
  landmarks: [room.nearCollege, room.locality],
  houseRules: ['No smoking indoors', 'Keep shared spaces clean'],
}));
export const mealData = [
  [
    'Sahyadri Dining Hall',
    'Sadar Bazar',
    'Veg',
    85,
    2400,
    'Chapati, dal, rice, two vegetables and curd',
    thali,
  ],
  [
    'Gharachi Chav',
    'Godoli',
    'Veg & Non-Veg',
    110,
    2900,
    'Paneer masala, roti, rice and weekend chicken curry',
    curry,
  ],
  [
    'Powai Tiffin House',
    'Powai Naka',
    'Non-Veg',
    120,
    3100,
    'Chicken thali with bhakri, rice and salad',
    rice,
  ],
].map(([name, locality, diet, dailyRate, tiffinRate, menuHighlight, url], i) => ({
  id: 'meal-' + i,
  name,
  locality,
  city: 'Satara',
  diet,
  dailyRate,
  tiffinRate,
  menuHighlight,
  photos: [{ id: 'dish-' + i, label: name, url, uploadedBy: 'Mess Owner' }],
  postedBy: 'Mess Owner',
  timings: '12–3 pm · 7–10 pm',
  rating: [4.8, 4.6, 4.7][i],
  reviews: [32, 21, 18][i],
  addedLabel: 'This week',
}));
export const visits = [4, 1].map((index, i) => ({
  id: 'visit-' + i,
  listingId: roomData[index].id,
  title: roomData[index].title,
  propertyTitle: roomData[index].title,
  locality: roomData[index].locality,
  visitorName: i ? 'Ananya' : 'Om',
  visitorUserId: i ? member.id : 'visitor-om',
  listerUserId: roomData[index].owner.id,
  date: i ? 'Tomorrow' : 'Today',
  time: i ? '11:00 AM' : '5:30 PM',
  role: i ? 'outgoing' : 'incoming',
  status: i ? 'Confirmed' : 'Pending',
  apiStatus: i ? 'CONFIRMED' : 'PENDING',
}));
export const threads = [1, 4, 0].map((index, i) => {
  const room = roomData[index];
  return {
    id: 'chat-' + i,
    ownerName: i === 1 ? 'Om Shinde' : room.owner.name,
    propertyTitle: room.title,
    listingId: room.id,
    locality: room.locality,
    hasVisitRequest: i !== 2,
    unread: i === 1 ? 1 : 0,
    messages:
      i === 1
        ? [{ visitCard: visits[0], time: '10:45 AM' }]
        : [
            {
              sender: 'user',
              text: 'Hi, is the room still available?',
              time: '9:15 AM',
              isRead: true,
            },
            { sender: 'owner', text: 'Yes, you can come by tomorrow morning.', time: '9:20 AM' },
            ...(i === 0 ? [{ visitCard: visits[1], time: '9:30 AM' }] : []),
          ],
  };
});
export const alerts = [
  {
    id: 'a',
    audience: 'lister',
    title: 'Did Om move in?',
    body: 'Update the vacancy for your flat in Karanje.',
    time: '12 min ago',
    unread: true,
    type: 'VISIT_FOLLOWUP',
    visitId: visits[0].id,
    listingId: visits[0].listingId,
  },
  {
    id: 'b',
    audience: 'tenant',
    title: 'Your visit is confirmed',
    body: 'Meet Meera at Powai Naka tomorrow at 11:00 AM.',
    time: '1 hour ago',
    unread: true,
    chatId: 'chat-0',
    listingId: visits[1].listingId,
  },
  {
    id: 'c',
    audience: 'tenant',
    title: 'New message from Pranav',
    body: 'Yes, you can come by tomorrow morning.',
    time: 'Yesterday',
    unread: false,
    chatId: 'chat-2',
  },
];
export const preferences = {
  inquiryAlertsEnabled: true,
  listingChangeAlertsEnabled: true,
  newListingAlertsEnabled: false,
};
export const reviews = {
  totalCount: 2,
  avgRating: 4.5,
  distribution: [5, 4, 3, 2, 1].map((stars) => ({
    stars,
    count: stars >= 4 ? 1 : 0,
    percentage: stars >= 4 ? 50 : 0,
  })),
  reviews: [
    {
      id: 'review-1',
      stars: 5,
      reviewerName: 'Tanvi',
      note: 'The room was clean and the bus stop was an easy walk.',
      isVerifiedStay: true,
      feedbackTags: ['Clean room'],
    },
    {
      id: 'review-2',
      stars: 4,
      reviewerName: 'Rohan',
      note: 'Helpful owner and a quiet neighbourhood.',
    },
  ],
};
