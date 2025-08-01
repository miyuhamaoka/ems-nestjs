const axios = require('axios');

const BASE_URL = 'http://localhost:3001';

async function testEmployeeSearch() {
  try {
    console.log('Testing Employee Search API...\n');

    // Test basic search
    console.log('1. Testing basic search with pagination:');
    const searchResponse = await axios.get(`${BASE_URL}/employees/search`, {
      params: {
        page: 1,
        limit: 5,
        sortBy: 'firstName',
        sortOrder: 'ASC'
      }
    });
    console.log('Response:', JSON.stringify(searchResponse.data, null, 2));

    // Test search with filters
    console.log('\n2. Testing search with name filter:');
    const nameSearchResponse = await axios.get(`${BASE_URL}/employees/search`, {
      params: {
        search: 'john',
        page: 1,
        limit: 10
      }
    });
    console.log('Response:', JSON.stringify(nameSearchResponse.data, null, 2));

    // Test search with department filter
    console.log('\n3. Testing search with department filter:');
    const deptSearchResponse = await axios.get(`${BASE_URL}/employees/search`, {
      params: {
        departmentId: 1,
        page: 1,
        limit: 10
      }
    });
    console.log('Response:', JSON.stringify(deptSearchResponse.data, null, 2));

    // Test search with position filter
    console.log('\n4. Testing search with position filter:');
    const positionSearchResponse = await axios.get(`${BASE_URL}/employees/search`, {
      params: {
        position: 'engineer',
        page: 1,
        limit: 10
      }
    });
    console.log('Response:', JSON.stringify(positionSearchResponse.data, null, 2));

    console.log('\n✅ All tests completed successfully!');

  } catch (error) {
    console.error('❌ Test failed:', error.response?.data || error.message);
  }
}

// Run the test
testEmployeeSearch();