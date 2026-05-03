export const MOCK_USER = {
  uid: 'test-user-123',
  email: 'test@loom.edu',
  displayName: 'Test Learner',
};

export const MOCK_ARTICLES = [
  {
    id: 'art-1',
    topic: 'Democracy',
    difficulty: 'beginner',
    title: 'Understanding Elections',
    body: 'Elections are the cornerstone of democracy...'.repeat(50), // long enough to scroll
  }
];

export const MOCK_MINDMAP = {
  nodes: [
    { id: '1', data: { label: 'Electoral College' }, position: { x: 0, y: 0 } },
    { id: '2', data: { label: 'Electors' }, position: { x: 250, y: 0 } },
    { id: '3', data: { label: 'Swing States' }, position: { x: -250, y: 0 } },
    { id: '4', data: { label: 'Winner-Take-All' }, position: { x: 0, y: 250 } },
    { id: '5', data: { label: 'Popular Vote' }, position: { x: 0, y: -250 } },
  ],
  edges: [
    { id: 'e1-2', source: '1', target: '2' },
    { id: 'e1-3', source: '1', target: '3' },
    { id: 'e1-4', source: '1', target: '4' },
    { id: 'e1-5', source: '1', target: '5' },
  ]
};

export const MOCK_SYNC_RESPONSE = {
  status: 'success',
  message: 'Data synced to sheets',
};
