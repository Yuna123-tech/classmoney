import { GoogleGenAI } from "@google/genai";

export async function generateEncouragement(studentName: string, balance: number, currencyName: string = "미소", apiKey: string) {
  if (!apiKey) return "오늘도 멋진 하루 보내세요!";
  const ai = new GoogleGenAI({ apiKey });
  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: `너는 초등학교 선생님이야. ${studentName} 학생이 현재 학급 화폐인 '${currencyName}'를 ${balance}${currencyName} 모았어. 
      이 학생에게 칭찬과 격려의 한마디를 아주 짧고 다정하게(20자 내외) 한국어로 해줘.`,
    });
    return response.text || "오늘도 멋진 하루 보내세요!";
  } catch (error) {
    console.error("AI Error:", error);
    return "오늘도 화이팅!";
  }
}

export async function analyzeEconomy(students: any[], currencyName: string = "미소", apiKey: string) {
  if (!apiKey) return "경제 활동이 활발하게 이루어지고 있습니다.";
  const ai = new GoogleGenAI({ apiKey });
  try {
    const studentData = students.map(s => `${s.name}: ${s.balance}${currencyName}`).join(", ");
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: `너는 학급 경제 전문가야. 현재 우리 반 학생들의 학급 화폐 '${currencyName}' 보유 현황은 다음과 같아: [${studentData}].
      이 데이터를 바탕으로 현재 학급 경제 상황을 분석하고, 선생님이 참고할 만한 조언을 한 문장으로 해줘.`,
    });
    return response.text || "경제 활동이 활발하게 이루어지고 있습니다.";
  } catch (error) {
    return "데이터를 분석 중입니다.";
  }
}

export async function evaluateWriting(topic: string, content: string, apiKey: string) {
  if (!apiKey) return {
    feedback: "글을 잘 읽어보았어요! 정성껏 써주어서 고마워요.",
    status: "PASS"
  };
  const ai = new GoogleGenAI({ apiKey });
  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: `너는 초등학교 선생님이야. 오늘 글쓰기 주제는 '${topic}'이야.
      학생이 쓴 글은 다음과 같아: [${content}].
      
      이 글을 읽고 다음 형식으로 피드백을 줘:
      1. 칭찬과 격려 (다정하게)
      2. 보상 여부 (글이 너무 짧거나 성의가 없으면 'REJECT', 잘 썼으면 'PASS')
      
      응답은 반드시 JSON 형식으로 해줘:
      {
        "feedback": "선생님의 다정한 피드백 내용",
        "status": "PASS" 또는 "REJECT"
      }`,
      config: {
        responseMimeType: "application/json"
      }
    });
    
    if (response.text) {
      return JSON.parse(response.text);
    }
    throw new Error("No response from AI");
  } catch (error) {
    console.error("AI Evaluation Error:", error);
    return {
      feedback: "글을 잘 읽어보았어요! 정성껏 써주어서 고마워요.",
      status: "PASS"
    };
  }
}
