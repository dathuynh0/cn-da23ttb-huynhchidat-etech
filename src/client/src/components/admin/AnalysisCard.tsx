import type { LucideIcon } from "lucide-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "../ui/card";

interface AnalysisCardProps {
    title: string;
    value: number;
    icon: LucideIcon
}

const AnalysisCard = ({ title, value, icon: Icon }: AnalysisCardProps) => {
    return (
        <Card className="w-full">
            <CardHeader className="flex items-center justify-between">
                <CardTitle className="font-bold text-lg">
                    {value}
                </CardTitle>
                <Icon className="text-gray-500 h-5 w-5"/>
            </CardHeader>
            <CardContent className="font-bold text-slate-900">
                {title}
            </CardContent>
        </Card>
    )
}

export default AnalysisCard