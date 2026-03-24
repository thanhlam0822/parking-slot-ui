const pages = {
  // userHome: {name: 'User home', path: '/'},
  // userLogin: {name: 'User Login', path: '/login'},
  // userRegister: {name: 'User register', path: '/register'},
  // registerParkingLot: {name: 'Register parking lot', path: '/register-parking-lot'},
  adminLogin: { name: 'Admin login', path: '/login' },
  adminLayout: { name: 'Admin Layout', path: '/admin' },
  adminHome: { name: 'Admin home', path: '/admin/home' },
  parkingLotManagement: { name: 'Parking Lot Management', path: '/admin/parking-lot-management' },
  bookingTicket: { name: 'Booking Ticket', path: '/booking-ticket' },
  ticketDetail: { name: 'Ticket Detail', path: '/ticket-detail' },
  parkingGraphEditorAdmin: {
    name: 'Parking Graph Editor Admin',
    path: '/admin/parking-graph-editor/:id',
  },
  parkingGraphEditor: { name: 'Parking Graph Editor', path: '/parking-graph-editor/:id' },
};

export default pages;
