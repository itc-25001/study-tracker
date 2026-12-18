-- CreateTable
CREATE TABLE "StudyRecord" (
    "id" SERIAL NOT NULL,
    "subject" TEXT NOT NULL,
    "studyContent" TEXT NOT NULL,
    "studyDate" DATE NOT NULL,
    "minutes" INTEGER NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "StudyRecord_pkey" PRIMARY KEY ("id")
);
