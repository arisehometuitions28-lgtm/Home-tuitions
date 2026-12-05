async function testRegistration() {
  const url = 'https://motivation-personals-experiences-terminal.trycloudflare.com/api/auth/register/student';
  console.log(`Sending live registration to: ${url}`);
  try {
    const res = await fetch(url, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        fullName: 'Bhoomika Student Phone',
        email: 'bhoomikastudent@gmail.com',
        mobileNumber: '9391807082',
        password: 'Password@123',
        academicClass: 'Class 10',
        tuitionLocality: 'Visakhapatnam',
        subjectsNeeded: ['Mathematics', 'Science'],
        board: 'CBSE'
      })
    });

    const data = await res.json();
    console.log('Response Status:', res.status);
    console.log('Response Data:', JSON.stringify(data, null, 2));
  } catch (err) {
    console.error('Fetch error:', err);
  }
}

testRegistration();
