const registrationForm = document.getElementById('registration');

registrationForm.addEventListener('submit', async (event) => {
    event.preventDefault();

    const username = document.getElementById('username').value;
    const password = document.getElementById('password').value;


   /* Never log the passwords or the username in real app 
   console.log('Username:' , username);
    console.log('Password:' , password);

    //console.log('Registration form submitted');*/

    const tokenResponse = await fetch('/csrf-token');
    const tokenData = await tokenResponse.json();

    const response = await fetch('/register', {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
            'X-CSRF-Token': tokenData.csrfToken
        },
        body: JSON.stringify({
            username: username,
            password: password
        })
    });

    
    
    const result = await response.json();

    document.getElementById('message').textContent = result.message || result.error;

    });



const loginForm = document.getElementById('login');

loginForm.addEventListener('submit', async (event) => {
    event.preventDefault();
    

    const username = document.getElementById('loginUsername').value;
    const password = document.getElementById('loginPassword').value;

    

    const tokenResponse = await fetch('/csrf-token');
    const tokenData = await tokenResponse.json();

    const response = await fetch('/login', {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
            'X-CSRF-Token': tokenData.csrfToken
        },
        body:JSON.stringify({
            username: username,
            password: password
        })
    });
    
    const result = await response.json();

    document.getElementById('loginMessage').textContent = result.message || result.error;


    
    document.getElementById('logoutButton').addEventListener('click', async () => {

        const tokenResponse = await fetch('/csrf-token');
        const tokenData = await tokenResponse.json();

        const response = await fetch('/logout', {
            method: 'POST',
            headers: {
                'X-CSRF-Token': tokenData.csrfToken
            }
    });

        const result = await response.json();

        document.getElementById('logoutMessage').textContent = 
        result.message || result.error;
    });


});
