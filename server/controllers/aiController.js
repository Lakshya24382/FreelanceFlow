const Groq = require('groq-sdk');

const client = new Groq({ apiKey: process.env.GROQ_API_KEY });

exports.draftEmail = async (req, res) => {
  try {
    const { projectName, clientName, deadline, milestonesTotal,
            milestonesCompleted, pendingTasks, hoursThisWeek, freelancerName } = req.body;

    const prompt = `You are a professional freelancer writing a project update email to a client.

Project context:
- Project: ${projectName}
- Client: ${clientName}
- Deadline: ${deadline}
- Milestones: ${milestonesCompleted} of ${milestonesTotal} complete
- Pending tasks: ${pendingTasks}
- Hours logged this week: ${hoursThisWeek}
- Freelancer name: ${freelancerName}

Write a short, professional project update email from the freelancer to the client.
Be specific, confident, and friendly. Include a subject line.
Sign off with the freelancer's actual name: ${freelancerName}. Do not use [Your Name] or any placeholder.`;

    const response = await client.chat.completions.create({
      model: 'llama-3.3-70b-versatile',
      max_tokens: 500,
      messages: [{ role: 'user', content: prompt }],
    });

    res.json({ email: response.choices[0].message.content });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};