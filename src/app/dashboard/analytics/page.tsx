import Link from "next/link";
import { BarChart3 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardHeader, CardTitle, CardDescription, CardFooter } from "@/components/ui/card";

export default function AnalyticsPage() {
  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold tracking-tight text-foreground">Trade analytics</h1>
      <Card>
        <CardHeader>
          <BarChart3 aria-hidden="true" className="mb-2 h-5 w-5 text-primary" />
          <CardTitle className="text-lg">Trade analytics aren’t available yet</CardTitle>
          <CardDescription>
            You can still see your open positions and orders in Trading.
          </CardDescription>
        </CardHeader>
        <CardFooter>
          <Button asChild variant="outline"><Link href="/dashboard/trading">View open positions</Link></Button>
        </CardFooter>
      </Card>
    </div>
  );
}
