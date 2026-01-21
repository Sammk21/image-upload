"use client";

import { Check } from "@gravity-ui/icons";
import { Button, Description, FieldError, Form, Input, Label, TextField, Card, Link } from "@heroui/react";
import { } from "@heroui/react";

export default function LoginComponent() {
    const onSubmit = (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        const formData = new FormData(e.currentTarget);
        const data: Record<string, string> = {};

        // Convert FormData to plain object
        formData.forEach((value, key) => {
            data[key] = value.toString();
        });

        alert(`Form submitted with: ${JSON.stringify(data, null, 2)}`);
    };

    return (
        <Card className="border ">
            <Card.Header>
                <Card.Title className="text-xl font-medium">
                    Login
                </Card.Title>
                <Card.Description className="text-gray-600" >
                    Login to continue
                </Card.Description>
            </Card.Header>
            <Card.Content>


                <Form className="flex w-96 flex-col gap-4" onSubmit={onSubmit}>
                    <TextField
                        isRequired
                        name="email"
                        type="email"
                        validate={(value) => {
                            if (!/^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}$/i.test(value)) {
                                return "Please enter a valid email address";
                            }

                            return null;
                        }}
                    >
                        <Label>Email</Label>
                        <Input className={"border border-gray-300 placeholder:text-gray-400 focus-visible:ring-1  ring-blue-500 focus:ring-1 "} placeholder="john@example.com" />
                        <FieldError />
                    </TextField>

                    <TextField
                        isRequired
                        minLength={8}
                        name="password"
                        type="password"
                        validate={(value) => {
                            if (value.length < 8) {
                                return "Password must be at least 8 characters";
                            }
                            if (!/[A-Z]/.test(value)) {
                                return "Password must contain at least one uppercase letter";
                            }
                            if (!/[0-9]/.test(value)) {
                                return "Password must contain at least one number";
                            }

                            return null;
                        }}
                    >
                        <Label>Password</Label>
                        <Input className={"border-gray-300 focus-visible:ring-1 focus:ring-1 ring-blue-500 placeholder:text-gray-400 border"} placeholder="Enter your password" />
                        <Description className="text-gray-400">Must be at least 8 characters with 1 uppercase and 1 number</Description>
                        <FieldError />
                    </TextField>

                    <div className="flex gap-2">
                        <Button className={"text-white bg-blue-500 hover:bg-blue-600"} type="submit">
                            <Check />
                            Submit
                        </Button>
                        <Button  className="text-black" type="reset" variant="secondary">
                            Reset
                        </Button>
                    </div>
                </Form>
            </Card.Content>
        </Card>
    );
}