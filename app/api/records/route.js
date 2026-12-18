
import prisma from "../../../lib/prisma";

export async function GET() {
  const records = await prisma.studyRecord.findMany({
    orderBy: {
      id: "desc",
    },
  });

  return Response.json(records);
}

export async function POST(request) {
  try {
    const body = await request.json();

    const { subject, studyContent, studyDate, minutes } = body;

    const date = new Date(`${studyDate}T00:00:00.000Z`);

    if (
      typeof subject !== "string" ||
      !subject.trim() ||
      subject.length > 100 ||
      typeof studyContent !== "string" ||
      !studyContent.trim() ||
      typeof studyDate !== "string" ||
      !/^\d{4}-\d{2}-\d{2}$/.test(studyDate) ||
      Number.isNaN(date.getTime()) ||
      date.toISOString().slice(0, 10) !== studyDate ||
      !Number.isInteger(minutes) ||
      minutes < 1 ||
      minutes > 1440
    ) {
      return Response.json(
        { error: "入力内容が不正です" },
        { status: 400 }
      );
    }

    const record = await prisma.studyRecord.create({
      data: {
        subject: subject.trim(),
        studyContent: studyContent.trim(),
        studyDate: date,
        minutes: minutes,
      },
    });

    return Response.json(record, { status: 201 });
  } catch (error) {
    console.error(error);

    return Response.json(
      { error: "学習記録の登録に失敗しました" },
      { status: 500 }
    );
  }
}