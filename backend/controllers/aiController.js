const axios = require('axios');
const Employee = require('../models/Employee');

// @desc    Get AI recommendation for employee(s)
// @route   POST /api/ai/recommend
// @access  Private
const getRecommendation = async (req, res, next) => {
  try {
    const { employeeId, allEmployees } = req.body;

    let prompt = '';

    if (allEmployees) {
      // Rank all employees
      const employees = await Employee.find().sort({ performanceScore: -1 });
      if (employees.length === 0) {
        return res.status(404).json({ success: false, message: 'No employees found' });
      }

      const employeeList = employees
        .map(
          (e, i) =>
            `${i + 1}. ${e.name} | Dept: ${e.department} | Score: ${e.performanceScore}/100 | Experience: ${e.experience} yrs | Skills: ${e.skills.join(', ')}`
        )
        .join('\n');

      prompt = `You are an expert HR Analytics AI. Analyze the following employee performance data and provide:
1. Overall team ranking with brief justification
2. Top 3 promotion candidates with reasons
3. Employees who need training/improvement plans
4. Team-wide skill gaps and recommendations
5. Overall team health assessment

Employee Data:
${employeeList}

Provide structured, actionable insights in a professional HR report format.`;
    } else if (employeeId) {
      // Single employee recommendation
      const employee = await Employee.findById(employeeId);
      if (!employee) {
        return res.status(404).json({ success: false, message: 'Employee not found' });
      }

      prompt = `You are an expert HR Analytics AI. Analyze this employee's performance data and provide:
1. Performance Assessment (based on score ${employee.performanceScore}/100)
2. Promotion Recommendation (Yes/No with clear reasoning)
3. Specific Training Suggestions (based on skills: ${employee.skills.join(', ')})
4. Career Development Roadmap (next 6-12 months)
5. Key Strengths & Areas for Improvement
6. AI Feedback Score: X/10

Employee Details:
- Name: ${employee.name}
- Department: ${employee.department}
- Performance Score: ${employee.performanceScore}/100
- Years of Experience: ${employee.experience}
- Skills: ${employee.skills.join(', ')}

Be specific, constructive, and professional. Format with clear sections.`;
    } else {
      return res.status(400).json({ success: false, message: 'Provide employeeId or set allEmployees: true' });
    }

    // Call OpenRouter API
    const response = await axios.post(
      'https://openrouter.ai/api/v1/chat/completions',
      {
        model: 'openai/gpt-3.5-turbo',
        messages: [{ role: 'user', content: prompt }],
        max_tokens: 1000,
      },
      {
        headers: {
          Authorization: `Bearer ${process.env.OPENROUTER_API_KEY}`,
          'Content-Type': 'application/json',
          'HTTP-Referer': 'http://localhost:3000',
          'X-Title': 'Employee Analytics System',
        },
      }
    );

    const aiResponse = response.data.choices[0].message.content;

    res.status(200).json({
      success: true,
      recommendation: aiResponse,
      model: response.data.model,
      tokensUsed: response.data.usage?.total_tokens,
    });
  } catch (error) {
    // Handle OpenRouter specific errors
    if (error.response?.data) {
      return res.status(error.response.status || 500).json({
        success: false,
        message: error.response.data.error?.message || 'AI API error',
      });
    }
    next(error);
  }
};

module.exports = { getRecommendation };
