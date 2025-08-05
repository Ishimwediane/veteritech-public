const fs = require('fs');
const FormData = require('form-data');
const axios = require('axios');

// Configuration
const BASE_URL = 'https://veteritech.onrender.com';
const EMAIL = 'your-email@example.com';
const PASSWORD = 'your-password';

// Test data
const testCVContent = `
DR. SARAH JOHNSON
Veterinarian

PROFESSIONAL SUMMARY
Experienced veterinarian with 8+ years specializing in small animal surgery and emergency medicine.

EDUCATION
Doctor of Veterinary Medicine
University of Veterinary Medicine, 2015
GPA: 3.8/4.0

EXPERIENCE
Senior Veterinarian
Happy Paws Animal Clinic, 2020-Present
- Lead veterinarian for emergency cases
- Perform complex surgical procedures
- Reduced surgery complications by 30%

SKILLS
- Surgical Procedures (Expert)
- Emergency Medicine (Advanced)
- Small Animal Surgery (Expert)

CERTIFICATIONS
Board Certified in Surgery
American College of Veterinary Surgeons, 2021
Credential ID: ACVS-12345

ACHIEVEMENTS
Veterinarian of the Year Award, 2022
`;

class CVSystemTester {
  constructor() {
    this.token = null;
    this.portfolioId = null;
  }

  async login() {
    try {
      console.log('🔐 Logging in...');
      const response = await axios.post(`${BASE_URL}/auth/login`, {
        email: EMAIL,
        password: PASSWORD
      });
      
      this.token = response.data.token;
      console.log('✅ Login successful');
      return true;
    } catch (error) {
      console.error('❌ Login failed:', error.response?.data || error.message);
      return false;
    }
  }

  async uploadCV() {
    try {
      console.log('📄 Uploading CV...');
      
      // Create a temporary text file
      const tempFile = 'test-cv.txt';
      fs.writeFileSync(tempFile, testCVContent);
      
      const formData = new FormData();
      formData.append('cv', fs.createReadStream(tempFile));
      
      const response = await axios.post(`${BASE_URL}/vet/upload-cv`, formData, {
        headers: {
          'Authorization': `Bearer ${this.token}`,
          ...formData.getHeaders()
        }
      });
      
      // Clean up temp file
      fs.unlinkSync(tempFile);
      
      this.portfolioId = response.data.data.portfolioId;
      console.log('✅ CV uploaded successfully');
      console.log('📊 Parsed data:', JSON.stringify(response.data.data.parsedData, null, 2));
      return true;
    } catch (error) {
      console.error('❌ CV upload failed:', error.response?.data || error.message);
      return false;
    }
  }

  async getPortfolio() {
    try {
      console.log('📋 Getting portfolio...');
      const response = await axios.get(`${BASE_URL}/vet/portfolio`, {
        headers: {
          'Authorization': `Bearer ${this.token}`
        }
      });
      
      console.log('✅ Portfolio retrieved successfully');
      console.log('📊 Portfolio data:', JSON.stringify(response.data.data.portfolio, null, 2));
      return true;
    } catch (error) {
      console.error('❌ Get portfolio failed:', error.response?.data || error.message);
      return false;
    }
  }

  async updatePortfolio() {
    try {
      console.log('✏️ Updating portfolio...');
      const response = await axios.put(`${BASE_URL}/vet/portfolio`, {
        summary: 'Updated professional summary with enhanced experience',
        hourlyRate: 160
      }, {
        headers: {
          'Authorization': `Bearer ${this.token}`,
          'Content-Type': 'application/json'
        }
      });
      
      console.log('✅ Portfolio updated successfully');
      return true;
    } catch (error) {
      console.error('❌ Update portfolio failed:', error.response?.data || error.message);
      return false;
    }
  }

  async getPublicPortfolio() {
    try {
      console.log('🌐 Getting public portfolio...');
      const response = await axios.get(`${BASE_URL}/vet/portfolio/123`);
      
      console.log('✅ Public portfolio retrieved successfully');
      return true;
    } catch (error) {
      console.error('❌ Get public portfolio failed:', error.response?.data || error.message);
      return false;
    }
  }

  async deletePortfolio() {
    try {
      console.log('🗑️ Deleting portfolio...');
      const response = await axios.delete(`${BASE_URL}/vet/portfolio`, {
        headers: {
          'Authorization': `Bearer ${this.token}`
        }
      });
      
      console.log('✅ Portfolio deleted successfully');
      return true;
    } catch (error) {
      console.error('❌ Delete portfolio failed:', error.response?.data || error.message);
      return false;
    }
  }

  async runAllTests() {
    console.log('🚀 Starting CV Parsing System Tests...\n');
    
    const tests = [
      { name: 'Login', fn: () => this.login() },
      { name: 'Upload CV', fn: () => this.uploadCV() },
      { name: 'Get Portfolio', fn: () => this.getPortfolio() },
      { name: 'Update Portfolio', fn: () => this.updatePortfolio() },
      { name: 'Get Public Portfolio', fn: () => this.getPublicPortfolio() },
      { name: 'Delete Portfolio', fn: () => this.deletePortfolio() }
    ];

    for (const test of tests) {
      console.log(`\n--- ${test.name} ---`);
      const success = await test.fn();
      if (!success) {
        console.log(`❌ Test failed: ${test.name}`);
        break;
      }
    }
    
    console.log('\n🎉 All tests completed!');
  }
}

// Run tests
if (require.main === module) {
  const tester = new CVSystemTester();
  tester.runAllTests().catch(console.error);
}

module.exports = CVSystemTester; 