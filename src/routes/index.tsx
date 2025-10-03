
import { Link, createFileRoute, useRouter } from "@tanstack/react-router";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import * as React from "react";

export const Route = createFileRoute("/")({
  component: IndexComponent,
});

function IndexComponent() {
  return (
    <div className="container flex flex-col items-center justify-center gap-6 pt-6 pb-8 md:py-10">
      <div className="flex max-w-[980px] flex-col items-center gap-4 text-center">
        <h1 className="text-4xl font-bold tracking-tighter sm:text-5xl md:text-6xl lg:text-7xl">
          Paperless Scanner
        </h1>
        <p className="max-w-[700px] text-lg text-muted-foreground sm:text-xl">
          A modern web-based document scanner for SANE-compatible devices with direct upload to paperless-ngx.
        </p>
      </div>
      
      <div className="flex gap-4">
        <Link to="/scanner">
          <Button size="lg">
            Start Scanning
          </Button>
        </Link>
      </div>
      
      <div className="grid gap-4 md:grid-cols-3 mt-8 w-full max-w-[980px]">
        <Card>
          <CardHeader>
            <CardTitle>📄 SANE Support</CardTitle>
          </CardHeader>
          <CardContent>
            <CardDescription>
              Works with any SANE-compatible scanner including network scanners via sane-airscan.
            </CardDescription>
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader>
            <CardTitle>🔄 Duplex Scanning</CardTitle>
          </CardHeader>
          <CardContent>
            <CardDescription>
              Support for automatic document feeders (ADF) with duplex scanning for both sides.
            </CardDescription>
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader>
            <CardTitle>📤 Paperless Integration</CardTitle>
          </CardHeader>
          <CardContent>
            <CardDescription>
              Direct upload to paperless-ngx for seamless document management workflow.
            </CardDescription>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
  
