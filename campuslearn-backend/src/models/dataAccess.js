const mockData = require('../data/mockData');

/**
 * Data Access Layer - Abstraction for database operations
 * Easy to switch between mock data and real database
 */
class DataAccess {
  constructor() {
    this.useFirebase = false; // Switch to true when Firebase is ready
  }

  // ==================== USER OPERATIONS ====================
  
  async findUserByEmail(email) {
    console.log(`Looking for user with email: ${email}`);
    const user = mockData.users.find(user => user.email === email);
    console.log(`User found:`, user ? 'YES' : 'NO');
    return user;
  }

  async findUserById(id) {
    console.log(`Looking for user with ID: ${id}`);
    const user = mockData.users.find(user => user.id === id);
    console.log(`User found:`, user ? 'YES' : 'NO');
    return user;
  }

  async getAllUsers() {
    if (this.useFirebase) {
      return [];
    }
    return mockData.users;
  }

  async createUser(userData) {
    if (this.useFirebase) {
      return null;
    }
    
    const newUser = {
      id: `user_${Date.now()}`,
      ...userData,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };
    
    mockData.users.push(newUser);
    return newUser;
  }

  async updateUser(id, updateData) {
    if (this.useFirebase) {
      return null;
    }
    
    const index = mockData.users.findIndex(user => user.id === id);
    if (index !== -1) {
      mockData.users[index] = { 
        ...mockData.users[index], 
        ...updateData,
        updatedAt: new Date().toISOString()
      };
      return mockData.users[index];
    }
    return null;
  }

  // ==================== SUBJECT OPERATIONS ====================
  
   async getAllSubjects(filters = {}) {
    console.log(`Getting subjects with filters:`, filters);
    let subjects = [...mockData.subjects];
    
    // Apply filters
    if (filters.courseId) {
      subjects = subjects.filter(sub => sub.courseId === filters.courseId);
      console.log(`Filtered by course ${filters.courseId}:`, subjects.length, 'subjects');
    }
    if (filters.departmentId) {
      subjects = subjects.filter(sub => sub.departmentId === filters.departmentId);
      console.log(`Filtered by department ${filters.departmentId}:`, subjects.length, 'subjects');
    }
    if (filters.year) {
      subjects = subjects.filter(sub => sub.year === filters.year);
      console.log(`Filtered by year ${filters.year}:`, subjects.length, 'subjects');
    }
    if (filters.semester) {
      subjects = subjects.filter(sub => sub.semester === filters.semester);
      console.log(`Filtered by semester ${filters.semester}:`, subjects.length, 'subjects');
    }
    
    console.log(`Final subjects count:`, subjects.length);
    return subjects;
  }

  async getSubjectById(id) {
    if (this.useFirebase) {
      return null;
    }
    return mockData.subjects.find(sub => sub.id === id);
  }

   async createSubject(subjectData) {
    console.log(`Creating subject:`, subjectData);
    const newSubject = {
      id: `sub_${Date.now()}`,
      ...subjectData,
      createdAt: new Date().toISOString()
    };
    
    mockData.subjects.push(newSubject);
    console.log(`Subject created with ID: ${newSubject.id}`);
    return newSubject;
  }

  async updateSubject(id, updateData) {
    console.log(`Updating subject ${id} with:`, updateData);
    const index = mockData.subjects.findIndex(sub => sub.id === id);
    if (index !== -1) {
      mockData.subjects[index] = { ...mockData.subjects[index], ...updateData };
      console.log(`Subject ${id} updated successfully`);
      return mockData.subjects[index];
    }
    console.log(`Subject ${id} not found`);
    return null;
  }

  async deleteSubject(id) {
    console.log(`Deleting subject: ${id}`);
    const index = mockData.subjects.findIndex(sub => sub.id === id);
    if (index !== -1) {
      const deleted = mockData.subjects.splice(index, 1)[0];
      console.log(`Subject ${deleted.id} deleted successfully`);
      
      // Also delete related materials
      const materialsCount = mockData.materials.length;
      mockData.materials = mockData.materials.filter(mat => mat.subjectId !== id);
      console.log(`Deleted ${materialsCount - mockData.materials.length} related materials`);
      return true;
    }
    console.log(`Subject ${id} not found`);
    return false;
  }

  // ==================== MATERIAL OPERATIONS ====================
  
 async getAllMaterials(subjectId = null) {
    console.log(`Getting materials for subject: ${subjectId || 'ALL'}`);
    let materials = [...mockData.materials];
    
    if (subjectId) {
      materials = materials.filter(mat => mat.subjectId === subjectId);
      console.log(`Filtered materials for subject ${subjectId}:`, materials.length, 'materials');
    }
    
    console.log(`Final materials count:`, materials.length);
    return materials;
  }

  async getMaterialById(id) {
    if (this.useFirebase) {
      return null;
    }
    return mockData.materials.find(mat => mat.id === id);
  }

 async createMaterial(materialData) {
    console.log(`Creating material:`, materialData);
    const newMaterial = {
      id: `mat_${Date.now()}`,
      ...materialData,
      uploadDate: new Date().toISOString()
    };
    
    mockData.materials.push(newMaterial);
    console.log(`Material created with ID: ${newMaterial.id}`);
    return newMaterial;
  }
  
  async updateMaterial(id, updateData) {
    if (this.useFirebase) {
      return null;
    }
    
    const index = mockData.materials.findIndex(mat => mat.id === id);
    if (index !== -1) {
      mockData.materials[index] = { ...mockData.materials[index], ...updateData };
      return mockData.materials[index];
    }
    return null;
  }

 async deleteMaterial(id) {
    console.log(`Deleting material: ${id}`);
    const index = mockData.materials.findIndex(mat => mat.id === id);
    if (index !== -1) {
      mockData.materials.splice(index, 1);
      console.log(`Material ${id} deleted successfully`);
      return true;
    }
    console.log(`Material ${id} not found`);
    return false;
  }
  



  // ==================== STUDENT ENROLLMENT OPERATIONS ====================
  
  async getStudentSubjects(studentId) {
    console.log(`Getting subjects for student: ${studentId}`);
    const enrollments = mockData.studentSubjects.filter(enr => enr.studentId === studentId);
    console.log(`Found enrollments:`, enrollments.length);
    
    const result = enrollments.map(enr => {
      const subject = mockData.subjects.find(sub => sub.id === enr.subjectId);
      console.log(`Subject for enrollment ${enr.id}:`, subject ? 'FOUND' : 'NOT FOUND');
      return { ...enr, subject };
    });
    
    return result;
  }

  async enrollStudent(studentId, subjectId) {
    if (this.useFirebase) {
      return null;
    }
    
    // Check if already enrolled
    const existingEnrollment = mockData.studentSubjects.find(
      enr => enr.studentId === studentId && enr.subjectId === subjectId
    );
    
    if (existingEnrollment) {
      throw new Error('Student already enrolled in this subject');
    }
    
    const enrollment = {
      id: `enroll_${Date.now()}`,
      studentId,
      subjectId,
      enrollmentDate: new Date().toISOString()
    };
    
    mockData.studentSubjects.push(enrollment);
    return enrollment;
  }

  async unenrollStudent(studentId, subjectId) {
    if (this.useFirebase) {
      return false;
    }
    
    const index = mockData.studentSubjects.findIndex(
      enr => enr.studentId === studentId && enr.subjectId === subjectId
    );
    
    if (index !== -1) {
      mockData.studentSubjects.splice(index, 1);
      return true;
    }
    return false;
  }

  // ==================== UTILITY METHODS ====================
  
  async getSubjectsByStudentProfile(studentId) {
    if (this.useFirebase) {
      return [];
    }
    
    const student = mockData.users.find(user => user.id === studentId);
    if (!student || student.role !== 'student') {
      return [];
    }
    
    return this.getAllSubjects({
      courseId: student.course,
      departmentId: student.department,
      year: student.year,
      semester: student.semester
    });
  }
}

module.exports = new DataAccess();