type UserData = {
    name: string;
    email: string;
    phone: string;
    address: string;
    gender: string;
    country: string;
    color: string;
    date: string;
};

type ErrorMessages = {
    requiredField: string;
    invalidEmail: string;
    invalidPhone: string;
};

class TestData {
    static getUserData(): UserData {
        return {
            name: 'John Doe',
            email: 'john.doe@example.com',
            phone: '1234567890',
            address: '123 Test Street',
            gender: 'male',
            country: 'USA',
            color: 'blue',
            date: '2025-10-12'
        };
    }

    static getErrorMessages(): ErrorMessages {
        return {
            requiredField: 'This field is required',
            invalidEmail: 'Please enter a valid email address',
            invalidPhone: 'Please enter a valid phone number'
        };
    }
}

export default TestData;