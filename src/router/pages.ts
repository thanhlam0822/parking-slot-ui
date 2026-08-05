const pages = {
  adminLogin: { name: 'Admin login', path: '/login' },
  adminLayout: { name: 'Admin Layout', path: '/admin' },
  adminHome: { name: 'Admin home', path: '/admin/home' },
  adminRegister: { name: 'Admin register', path: '/register' },
  parkingLotManagement: { name: 'Parking Lot Management', path: '/admin/parking-lot-management' },
  parkingGraphEditorAdmin: {
    name: 'Parking Graph Editor Admin',
    path: '/admin/parking-graph-editor/:id',
  },
  parkingGraphEditor: { name: 'Parking Graph Editor', path: '/parking-graph-editor/:id' },
};

export default pages;
